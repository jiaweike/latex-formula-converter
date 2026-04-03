import { describe, expect, it } from "vitest";

import { collectAllowedDevOrigins } from "@/lib/dev/allowed-dev-origins";

describe("collectAllowedDevOrigins", () => {
  it("includes private IPv4 addresses and normalized env origins", () => {
    const origins = collectAllowedDevOrigins(
      {
        em1: [
          {
            address: "192.168.1.43",
            family: "IPv4",
            internal: false,
            cidr: "192.168.1.43/24",
            mac: "00:00:00:00:00:00",
            netmask: "255.255.255.0",
          },
        ],
        lo: [
          {
            address: "127.0.0.1",
            family: "IPv4",
            internal: true,
            cidr: "127.0.0.1/8",
            mac: "00:00:00:00:00:00",
            netmask: "255.0.0.0",
          },
        ],
      },
      ["preview.example.test", "http://10.0.0.9:3000"],
    );

    expect(origins).toEqual(["preview.example.test", "10.0.0.9", "192.168.1.43"]);
  });

  it("filters out public, link-local, and duplicate addresses", () => {
    const origins = collectAllowedDevOrigins(
      {
        em1: [
          {
            address: "192.168.1.43",
            family: "IPv4",
            internal: false,
            cidr: "192.168.1.43/24",
            mac: "00:00:00:00:00:00",
            netmask: "255.255.255.0",
          },
          {
            address: "8.8.8.8",
            family: "IPv4",
            internal: false,
            cidr: "8.8.8.8/32",
            mac: "00:00:00:00:00:00",
            netmask: "255.255.255.255",
          },
          {
            address: "169.254.10.20",
            family: "IPv4",
            internal: false,
            cidr: "169.254.10.20/16",
            mac: "00:00:00:00:00:00",
            netmask: "255.255.0.0",
          },
        ],
        docker0: [
          {
            address: "172.17.0.1",
            family: "IPv4",
            internal: false,
            cidr: "172.17.0.1/16",
            mac: "00:00:00:00:00:00",
            netmask: "255.255.0.0",
          },
        ],
      },
      ["192.168.1.43", "http://192.168.1.43:3001"],
    );

    expect(origins).toEqual(["192.168.1.43", "172.17.0.1"]);
  });
});
