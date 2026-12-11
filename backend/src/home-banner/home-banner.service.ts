import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { isBannerImagePath } from '../storage/image-path.js';
import { StorageService } from '../storage/storage.service.js';
import { UpdateHomeBannerDto } from './home-banner.dto.js';

const ID = 1;

// Shown until the administrator edits the banner
const DEFAULTS = {
  title: 'Nueva temporada',
  linkText: 'Ver colección',
  linkTarget: 'all',
  imagePath: null as string | null,
  mobileImagePath: null as string | null,
};

// Targets that are not a category
const FIXED_TARGETS = ['all', 'new'];

@Injectable()
export class HomeBannerService {
  private readonly logger = new Logger(HomeBannerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async find() {
    const banner = await this.current();
    // A category can be deactivated or deleted after being linked
    const target = (await this.isValidTarget(banner.linkTarget))
      ? banner.linkTarget
      : 'all';
    return this.toResponse({ ...banner, linkTarget: target });
  }

  async update(dto: UpdateHomeBannerDto) {
    const { linkTarget, imagePath, mobileImagePath } = dto;
    if (linkTarget !== undefined && !(await this.isValidTarget(linkTarget))) {
      throw new BadRequestException(
        'linkTarget must be "all", "new" or the slug of an active category',
      );
    }

    const previous = await this.current();
    const newPictures = [
      ['imagePath', imagePath, previous.imagePath],
      ['mobileImagePath', mobileImagePath, previous.mobileImagePath],
    ].flatMap(([name, path, before]) =>
      typeof path === 'string' && path !== before ? [{ name, path }] : [],
    );
    for (const { name, path } of newPictures) {
      if (!isBannerImagePath(path)) {
        throw new BadRequestException(`${name} is not a banner upload`);
      }
      if (!(await this.storage.exists(path))) {
        throw new BadRequestException('No file was uploaded at this path');
      }
    }

    const { title, linkText } = dto;
    const changes = { title, linkText, linkTarget, imagePath, mobileImagePath };
    let saved;
    try {
      saved = await this.prisma.homeBanner.upsert({
        where: { id: ID },
        create: {
          id: ID,
          title: title ?? previous.title,
          linkText: linkText ?? previous.linkText,
          linkTarget: linkTarget ?? previous.linkTarget,
          imagePath: imagePath ?? null,
          mobileImagePath: mobileImagePath ?? null,
        },
        update: changes,
      });
    } catch (error) {
      for (const { path } of newPictures) {
        await this.discard(path);
      }
      throw error;
    }

    // Only after saving, so the home page never points to a missing file
    for (const [before, after] of [
      [previous.imagePath, saved.imagePath],
      [previous.mobileImagePath, saved.mobileImagePath],
    ]) {
      if (before && before !== after) {
        await this.discard(before);
      }
    }
    return this.toResponse(saved);
  }

  private async current() {
    const banner = await this.prisma.homeBanner.findUnique({
      where: { id: ID },
    });
    return banner ?? DEFAULTS;
  }

  private async isValidTarget(target: string) {
    if (FIXED_TARGETS.includes(target)) {
      return true;
    }
    const category = await this.prisma.category.findFirst({
      where: { slug: target, active: true },
      select: { id: true },
    });
    return category !== null;
  }

  // A file that cannot be removed does not undo what was already saved
  private async discard(path: string) {
    try {
      await this.storage.remove([path]);
    } catch {
      this.logger.warn(`Banner file left in storage: ${path}`);
    }
  }

  private toResponse(banner: typeof DEFAULTS) {
    const { title, linkText, linkTarget, imagePath, mobileImagePath } = banner;
    return {
      title,
      linkText,
      linkTarget,
      imageUrl: imagePath ? this.storage.publicUrl(imagePath) : null,
      mobileImageUrl: mobileImagePath
        ? this.storage.publicUrl(mobileImagePath)
        : null,
    };
  }
}
