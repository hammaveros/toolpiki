'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface IpInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  loc?: string;
  org?: string;
  timezone?: string;
}

export function IpLookupEn() {
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchIpInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('https://ipinfo.io/json');
      if (!response.ok) throw new Error('Failed to fetch IP info');
      const data = await response.json();
      setIpInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'IP lookup failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIpInfo();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={fetchIpInfo} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
          {error}
        </div>
      )}

      {ipInfo && (
        <Card variant="bordered" className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Your IP Address</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {ipInfo.ip}
                </span>
                <CopyButton text={ipInfo.ip} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              {ipInfo.city && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">City</span>
                  <p className="font-medium">{ipInfo.city}</p>
                </div>
              )}
              {ipInfo.region && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Region</span>
                  <p className="font-medium">{ipInfo.region}</p>
                </div>
              )}
              {ipInfo.country && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Country</span>
                  <p className="font-medium">{ipInfo.country}</p>
                </div>
              )}
              {ipInfo.loc && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Coordinates</span>
                  <p className="font-medium font-mono text-sm">{ipInfo.loc}</p>
                </div>
              )}
              {ipInfo.org && (
                <div className="md:col-span-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">ISP/Organization</span>
                  <p className="font-medium">{ipInfo.org}</p>
                </div>
              )}
              {ipInfo.timezone && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Timezone</span>
                  <p className="font-medium">{ipInfo.timezone}</p>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 What is IP Lookup?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">IP Lookup displays your public IP address and geolocation information.</strong>{' '}
          Shows details like <strong>ISP, city, region, country, coordinates, and timezone</strong>.
          Useful for <strong>verifying VPN connections</strong>, setting up remote access, or troubleshooting network issues.
          Data is fetched in real-time from <strong>ipinfo.io API</strong> directly in your browser.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">If your <strong>IP and location change</strong> when you toggle a VPN, it&apos;s working. If they don&apos;t, you may have a leak.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Open the page</strong> — the lookup runs automatically. There is nothing to type; your current public IP and location details load as soon as the page opens.</li>
          <li><strong>Copy your IP</strong> — click the copy button next to the large IP address to put it on your clipboard.</li>
          <li><strong>Read the details</strong> — city, region, country, coordinates, ISP/organization, and timezone appear as separate fields. Any field the lookup service has no data for is simply hidden.</li>
          <li><strong>Change networks, then press Refresh</strong> — after switching a VPN on or off, or moving from Wi-Fi to mobile data, refresh to compare the new result with the old one.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          The request goes straight from your browser to ipinfo.io. If an ad blocker or privacy extension blocks third-party requests,
          or the lookup service is temporarily unavailable, you will see an error message instead. Wait a moment and try again,
          or allow the request in your blocker.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 IP Information Fields
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Field</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Use Case</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">IP Address</td><td>Public IP (IPv4/IPv6)</td><td>Remote access, server whitelisting</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">City/Region</td><td>Approximate location</td><td>VPN location verification</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Country</td><td>ISO country code</td><td>Geo-restricted content access</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Coordinates</td><td>Latitude, longitude</td><td>Rough location (low accuracy)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">ISP/Org</td><td>Internet service provider</td><td>Network issue reporting</td></tr>
              <tr><td className="py-2 px-2 font-medium">Timezone</td><td>Time zone info</td><td>Server time synchronization</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The ISP/organization field usually reads as an <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">AS number + company name</code>.
          An AS (Autonomous System) number identifies the network operator, such as an ISP or cloud provider, whose network
          your traffic leaves through. The timezone is shown in the &quot;Region/City&quot; format, for example{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">America/New_York</code>, and like the
          location fields it is estimated from the IP address.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏠 Public vs. Private IP Addresses
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          This tool shows your <strong>public IP</strong>: the address the rest of the internet sees. At home, your router
          usually receives one public address and shares it with every device on the network. The address you see in your
          computer&apos;s network settings, such as{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">192.168.1.10</code>, is a{' '}
          <strong>private IP</strong> that only works inside your local network. That is why the two numbers differ.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Range</th>
                <th className="text-left py-2 px-2">Type</th>
                <th className="text-left py-2 px-2">Commonly Seen On</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">192.168.0.0 – 192.168.255.255</td><td>Private</td><td>Home routers</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">10.0.0.0 – 10.255.255.255</td><td>Private</td><td>Corporate networks</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">172.16.0.0 – 172.31.255.255</td><td>Private</td><td>Docker, office networks</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">127.0.0.1</td><td>Loopback</td><td>Your own computer</td></tr>
              <tr><td className="py-1.5 px-2">Everything else</td><td>Public</td><td>Addresses visible on the internet</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          To reach a device at home from outside, you typically need your <strong>public IP plus port forwarding</strong> on the router.
          Most residential connections use a <strong>dynamic IP</strong> that can change over time, so people often pair port
          forwarding with a DDNS service that keeps a hostname pointed at the current address.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 IPv4 vs. IPv6
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          <strong>IPv4</strong> addresses are 32 bits long and written as four numbers separated by dots. That allows roughly
          4.3 billion addresses, which is why the free pool has essentially run out. <strong>IPv6</strong> uses 128-bit addresses
          written in hexadecimal groups separated by colons, giving an address space so large that exhaustion is not a practical concern.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Aspect</th>
                <th className="text-left py-2 px-2">IPv4</th>
                <th className="text-left py-2 px-2">IPv6</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">Length</td><td>32 bits</td><td>128 bits</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">Example</td><td className="font-mono">203.0.113.25</td><td className="font-mono">2001:db8::1</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">Total addresses</td><td>About 4.3 billion</td><td>About 3.4 × 10^38</td></tr>
              <tr><td className="py-1.5 px-2 font-medium">Sharing</td><td>Router shares one address via NAT</td><td>Each device can get its own public address</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          If both your ISP and your device support IPv6, this tool may display an IPv6 address. Seeing IPv4 on one network and
          IPv6 on another with the same device is normal.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📍 Why the Location May Be Wrong
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          An IP address does not contain a location. Lookup services estimate it from registration and routing data about which
          provider uses an address block and where. As a result, you will often see:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>A city tens of miles away</strong> — the estimate may point to your ISP&apos;s hub or a data center.</li>
          <li><strong>Very rough results on mobile data</strong> — carriers often route traffic through central gateways, so the location reflects the gateway rather than you.</li>
          <li><strong>Head office locations on corporate networks</strong> — if a branch office connects through headquarters, the headquarters location shows up.</li>
          <li><strong>The VPN server location</strong> — this is expected. If your real location still appears, the VPN is not routing your traffic.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Treat the result as <strong>city-level reference information</strong> at best. An IP address alone cannot pinpoint a street address or identify a person.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 IP Address Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>VPN verification</strong>: Check if IP and country change after connecting to VPN</li>
          <li><strong>Router setup</strong>: Public IP needed for port forwarding and DDNS</li>
          <li><strong>Security audit</strong>: Compare suspicious login IPs with your own</li>
          <li><strong>Remote access</strong>: Know your IP for connecting from outside</li>
          <li><strong>Allowlisting</strong>: Share your current public IP when a server, database, or admin panel only accepts connections from approved addresses</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Is it dangerous if my IP address is exposed?',
            answer: 'An IP address alone cannot reveal your exact address or personal information. However, it could be targeted for DDoS attacks, so avoid sharing it in untrusted places.',
          },
          {
            question: 'Why does my IP address keep changing?',
            answer: 'Most home connections use dynamic IPs, so the address can change after a router restart or after a period of time. If you need a fixed address, ask your ISP about a static IP or use a DDNS service.',
          },
          {
            question: 'Do all devices on the same Wi-Fi have the same IP?',
            answer: 'Their public IPv4 address is usually the same, because the router shares one public address and hands out private addresses internally. Opening this tool on your phone and laptop on the same Wi-Fi typically shows the same public IP.',
          },
          {
            question: 'Is my lookup result stored anywhere?',
            answer: 'This tool does not store the result. To get location details, your browser sends a request directly to ipinfo.io, a third-party service, which may keep its own request logs.',
          },
        ]}
      />
    </div>
  );
}
