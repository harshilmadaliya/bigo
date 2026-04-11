
export function extractHandle(url: string, platform: string) {
  if (platform === "leetcode") {
    return url.split("/").filter(Boolean).pop();
  }

  if (platform === "codeforces") {
    const match = url.match(/handle=([^&]+)/);
    return match ? match[1] : null;
  }

  return null;
}