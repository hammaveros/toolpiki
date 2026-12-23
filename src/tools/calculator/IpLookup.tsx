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

export function IpLookup() {
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchIpInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('https://ipinfo.io/json');
      if (!response.ok) throw new Error('IP 정보를 가져올 수 없습니다');
      const data = await response.json();
      setIpInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'IP 조회 실패');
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
          {loading ? '조회 중...' : '다시 조회'}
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
              <span className="text-sm text-gray-500 dark:text-gray-400">내 IP 주소</span>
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
                  <span className="text-sm text-gray-500 dark:text-gray-400">도시</span>
                  <p className="font-medium">{ipInfo.city}</p>
                </div>
              )}
              {ipInfo.region && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">지역</span>
                  <p className="font-medium">{ipInfo.region}</p>
                </div>
              )}
              {ipInfo.country && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">국가</span>
                  <p className="font-medium">{ipInfo.country}</p>
                </div>
              )}
              {ipInfo.loc && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">좌표</span>
                  <p className="font-medium font-mono text-sm">{ipInfo.loc}</p>
                </div>
              )}
              {ipInfo.org && (
                <div className="md:col-span-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">ISP/조직</span>
                  <p className="font-medium">{ipInfo.org}</p>
                </div>
              )}
              {ipInfo.timezone && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">타임존</span>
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
          🌐 IP 주소 조회란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">IP 주소 조회는 현재 기기의 공인 IP 주소와 위치 정보를 확인하는 도구입니다.</strong>{' '}
          <strong>ISP, 도시, 지역, 국가, 좌표, 타임존</strong> 등 다양한 정보를 표시합니다.
          <strong>VPN/프록시 작동 확인</strong>이나 원격 접속 설정 시 자신의 IP를 파악하는 데 유용합니다.
          <strong>ipinfo.io API</strong>를 통해 실시간으로 조회하며, 브라우저에서 바로 확인 가능합니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>VPN을 켰을 때</strong> 표시되는 IP/위치가 바뀌었다면 정상 작동하는 것입니다. 동일하다면 누수(leak)일 수 있어요.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>페이지를 열면 자동 조회</strong> — 별도 입력 없이 접속한 순간 현재 네트워크의 공인 IP와 위치 정보를 불러옵니다.</li>
          <li><strong>IP 주소 확인 및 복사</strong> — 상단에 크게 표시된 IP 옆의 복사 버튼을 누르면 클립보드에 바로 복사됩니다.</li>
          <li><strong>세부 항목 확인</strong> — 도시, 지역, 국가, 좌표, ISP/조직, 타임존이 카드 형태로 표시됩니다. 조회 서비스에 데이터가 없는 항목은 표시되지 않습니다.</li>
          <li><strong>네트워크를 바꾼 뒤 &apos;다시 조회&apos;</strong> — VPN을 켜고 끄거나 와이파이에서 모바일 데이터로 전환했다면 버튼을 눌러 바뀐 결과를 비교해 보세요.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          조회 요청은 브라우저에서 ipinfo.io로 직접 전송됩니다. 광고 차단 확장 프로그램이 외부 요청을 막거나
          조회 서비스가 일시적으로 응답하지 않으면 오류 메시지가 나타날 수 있으니, 이때는 잠시 후 다시 시도하거나 차단 설정을 확인해 보세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 IP 주소 정보 항목
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">설명</th>
                <th className="text-left py-2 px-2">활용 예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">IP 주소</td><td>공인 IP (IPv4/IPv6)</td><td>원격 접속 설정, 서버 화이트리스트</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">도시/지역</td><td>대략적인 위치</td><td>VPN 접속 지역 확인</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">국가</td><td>ISO 국가 코드</td><td>지역 제한 콘텐츠 접근 확인</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">좌표</td><td>위도, 경도</td><td>대략적 위치 파악 (정확도 낮음)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">ISP/조직</td><td>인터넷 서비스 제공업체</td><td>네트워크 문제 신고 시 참고</td></tr>
              <tr><td className="py-2 px-2 font-medium">타임존</td><td>시간대 정보</td><td>서버 시간 동기화 확인</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          ISP/조직 항목은 보통 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">AS번호 + 회사명</code> 형태로 표시됩니다.
          AS(자율 시스템) 번호는 통신사나 클라우드 사업자 같은 네트워크 운영 주체에 부여되는 식별 번호로,
          어느 회사의 망을 통해 인터넷에 나가고 있는지 알려줍니다. 타임존은 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Asia/Seoul</code>처럼
          &quot;대륙/도시&quot; 형식으로 표시되며, 이 역시 IP 위치를 기준으로 추정한 값입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏠 공인 IP와 사설 IP
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구가 보여주는 것은 <strong>공인 IP</strong>입니다. 인터넷에서 우리 집·회사를 식별하는 주소로,
          공유기가 대표로 하나를 받아 사용합니다. 반면 PC 설정에서 보이는{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">192.168.x.x</code> 같은 주소는{' '}
          <strong>사설 IP</strong>로, 집 안에서만 통하는 내부 번호입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">대역</th>
                <th className="text-left py-2 px-2">종류</th>
                <th className="text-left py-2 px-2">주로 보이는 곳</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">192.168.0.0 ~ 192.168.255.255</td><td>사설</td><td>가정용 공유기</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">10.0.0.0 ~ 10.255.255.255</td><td>사설</td><td>기업 내부망</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">172.16.0.0 ~ 172.31.255.255</td><td>사설</td><td>도커, 사내망</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">127.0.0.1</td><td>루프백</td><td>내 컴퓨터 자신</td></tr>
              <tr><td className="py-1.5 px-2">그 외</td><td>공인</td><td>인터넷에서 식별되는 주소</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          집 밖에서 집 안 기기에 접속하려면 <strong>공인 IP + 포트포워딩</strong> 설정이 필요합니다.
          다만 대부분의 가정용 회선은 공인 IP가 <strong>수시로 바뀌는 유동 IP</strong>라, 고정된 주소로 접속하려면
          DDNS를 함께 설정하는 것이 일반적입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 IPv4와 IPv6
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          IP 주소에는 두 가지 버전이 있습니다. 오랫동안 쓰여 온 <strong>IPv4</strong>는 점으로 구분한 숫자 네 덩어리로 이루어진 32비트 주소로,
          만들 수 있는 주소가 약 43억 개뿐이라 이미 신규 할당 여유가 거의 없습니다. 이를 해결하기 위해 등장한 <strong>IPv6</strong>는
          콜론으로 구분한 16진수로 표기하는 128비트 주소로, 사실상 고갈 걱정이 없을 만큼 주소 공간이 넓습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구분</th>
                <th className="text-left py-2 px-2">IPv4</th>
                <th className="text-left py-2 px-2">IPv6</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">주소 길이</td><td>32비트</td><td>128비트</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">표기 예시</td><td className="font-mono">203.0.113.25</td><td className="font-mono">2001:db8::1</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">주소 개수</td><td>약 43억 개</td><td>약 3.4 × 10^38개</td></tr>
              <tr><td className="py-1.5 px-2 font-medium">공유 방식</td><td>공유기가 사설 IP로 나눠 씀(NAT)</td><td>기기마다 공인 주소 부여 가능</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          통신사와 기기가 둘 다 IPv6를 지원하는 환경이라면 이 도구에 IPv6 주소가 표시될 수도 있습니다.
          같은 기기라도 어떤 네트워크에 연결되어 있느냐에 따라 IPv4가 나오기도, IPv6가 나오기도 하는 것은 정상입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📍 IP 위치가 실제와 다른 이유
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          IP에는 위치 정보가 담겨 있지 않습니다. 조회 서비스는 <strong>&quot;이 IP 대역은 어느 통신사가 어느 지역에 할당했다&quot;</strong>는
          등록 정보를 참고해 추정할 뿐입니다. 그래서 다음과 같은 일이 흔합니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>수십 km 떨어진 도시로 표시</strong> — 통신사 거점이나 데이터센터 위치가 잡히는 경우입니다.</li>
          <li><strong>모바일 데이터는 특히 부정확</strong> — 기지국이 아니라 통신사의 중앙 게이트웨이 위치가 나오는 경우가 많습니다.</li>
          <li><strong>회사 네트워크는 본사 주소로</strong> — 지사에서 접속해도 본사 회선을 통해 나가면 본사 위치로 표시됩니다.</li>
          <li><strong>VPN 사용 시 서버 위치</strong> — 이건 정상 동작입니다. 오히려 원래 위치가 그대로 보이면 VPN이 제대로 작동하지 않는 것입니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          정리하면 <strong>도시 수준의 참고 정보</strong>로만 보는 것이 맞습니다.
          IP만으로 집 주소나 개인을 특정할 수는 없습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 IP 주소 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>VPN 확인</strong>: VPN 연결 후 IP와 국가가 변경되었는지 확인</li>
          <li><strong>공유기 설정</strong>: 포트포워딩, DDNS 설정 시 공인 IP 필요</li>
          <li><strong>보안 점검</strong>: 의심스러운 접속 로그의 IP와 자신의 IP 비교</li>
          <li><strong>원격 접속</strong>: 외부에서 집/회사 접속 시 IP 주소 파악</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'IP 주소가 다른 사람에게 공개되면 위험한가요?',
            answer: 'IP 주소만으로는 정확한 주소나 개인정보를 알 수 없습니다. 다만 DDoS 공격의 대상이 될 수 있으므로 신뢰할 수 없는 곳에 공개하지 않는 것이 좋습니다.',
          },
          {
            question: '같은 와이파이에 연결된 기기들은 IP가 모두 같나요?',
            answer: '공인 IP 기준으로는 보통 같습니다. 공유기가 공인 IP 하나를 받아 내부 기기들에 사설 IP를 나눠 주기 때문에, 휴대폰과 PC에서 이 도구를 열면 같은 공인 IP가 표시되는 경우가 많습니다.',
          },
          {
            question: '조회한 IP 정보가 어딘가에 저장되나요?',
            answer: '이 도구는 조회 결과를 별도로 저장하지 않습니다. 다만 위치 정보를 얻기 위해 브라우저가 외부 서비스인 ipinfo.io에 직접 요청을 보내므로, 해당 서비스에는 요청 기록이 남을 수 있습니다.',
          },
          {
            question: 'IP 주소가 자꾸 바뀌는데 정상인가요?',
            answer: '정상입니다. 대부분의 가정용 회선은 유동 IP라 공유기를 재부팅하거나 일정 시간이 지나면 주소가 바뀝니다. 고정된 주소가 필요하면 통신사의 고정 IP 상품이나 DDNS를 이용하세요.',
          },
          {
            question: 'VPN을 켰는데 위치가 그대로예요.',
            answer: 'VPN이 제대로 적용되지 않았거나 일부 트래픽이 우회하지 않는 누수 상태일 수 있습니다. VPN 연결 후 페이지를 새로고침해 IP와 국가가 바뀌는지 다시 확인해 보세요.',
          },
        ]}
      />
    </div>
  );
}
