import { api } from "./api";
import { ApiError } from "./apiClient";

// PUT of a file that reports how much was sent. fetch cannot do that.
function send(uploadUrl, blob, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", uploadUrl);
    request.setRequestHeader("Content-Type", blob.type);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () =>
      request.status >= 200 && request.status < 300
        ? resolve()
        : reject(new ApiError(request.status));
    request.onerror = () => reject(new ApiError(0));
    request.send(blob);
  });
}

// Sends a picture straight to the storage and returns its path, which still
// has to be registered. `target` says what it is for and `onProgress` receives
// a number from 0 to 1 while the file is sent.
export async function uploadPhoto(blob, target, onProgress = () => {}) {
  const { path, uploadUrl } = await api.post("/storage/upload-url", {
    ...target,
    contentType: blob.type,
  });

  await send(uploadUrl, blob, onProgress);
  onProgress(1);

  return path;
}
