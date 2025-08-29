export function getIpfsUrl(url) {
  return url.startsWith('ipfs://')
  ? url.replace('ipfs://', 'http://localhost:8080/ipfs/')
  : url;
}