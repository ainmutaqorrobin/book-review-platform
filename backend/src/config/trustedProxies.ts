// Cloudflare's published address ranges, from https://www.cloudflare.com/ips/
// (read on 28 December 2026). If Cloudflare adds a range that is missing here,
// visitors arriving through it share one rate limit until it is added.
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
];

// A request passes through Cloudflare, nginx on the host and the Docker network.
// Express reads X-Forwarded-For from the right and takes the first address that
// is not one of these as the visitor. A fixed number of hops would be unsafe:
// a request sent straight to the server, past Cloudflare, has one hop fewer and
// could then choose its own address.
export const TRUSTED_PROXIES = [
  "loopback",
  "uniquelocal",
  ...CLOUDFLARE_RANGES,
];
