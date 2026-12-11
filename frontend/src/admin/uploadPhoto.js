import { api } from "./api";
import { ApiError } from "./apiClient";

// Sends a picture straight to the storage and returns its path, which still
// has to be registered. `target` says what it is for.
export async function uploadPhoto(blob, target) {
  const { path, uploadUrl } = await api.post("/storage/upload-url", {
    ...target,
    contentType: blob.type,
  });

  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": blob.type },
    body: blob,
  }).catch(() => {
    throw new ApiError(0);
  });
  if (!response.ok) throw new ApiError(response.status);

  return path;
}
