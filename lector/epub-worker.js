"use strict";

importScripts("vendor/fflate.js");

self.onmessage = async ({ data: { id, blob } }) => {
  let zip;
  try { zip = fflate.unzipSync(new Uint8Array(await blob.arrayBuffer())); }
  catch { self.postMessage({ id }); return; }
  const buffers = new Set(Object.values(zip).map(bytes => bytes.buffer));
  self.postMessage({ id, zip }, [...buffers]);
};
