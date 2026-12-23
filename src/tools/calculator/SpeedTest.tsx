'use client';

import { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type TestState = 'idle' | 'testing' | 'complete';
type TestPhase = 'download' | 'upload' | 'ping';

interface TestResult {
  download: number; // Mbps
  upload: number; // Mbps
  ping: number; // ms
  jitter: number; // ms
}

// 테스트용 데이터 URL (Cloudflare의 무료 테스트 서버 사용)
const TEST_DOWNLOAD_URL = 'https://speed.cloudflare.com/__down?bytes=';
const TEST_UPLOAD_URL = 'https://speed.cloudflare.com/__up';

export function SpeedTest() {
  const [state, setState] = useState<TestState>('idle');
  const [phase, setPhase] = useState<TestPhase>('ping');
  const [progress, setProgress] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [result, setResult] = useState<TestResult | null>(null);
  const [history, setHistory] = useState<TestResult[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Ping 테스트
  const testPing = useCallback(async (): Promise<{ ping: number; jitter: number }> => {
    const pings: number[] = [];
    const testCount = 5;

    for (let i = 0; i < testCount; i++) {
      const start = performance.now();
      try {
        await fetch(`${TEST_DOWNLOAD_URL}1`, {
          cache: 'no-store',
          signal: abortControllerRef.current?.signal,
        });
        const end = performance.now();
        pings.push(end - start);
      } catch {
        // 에러 무시
      }
      setProgress((i + 1) / testCount * 30);
    }

    if (pings.length === 0) return { ping: 0, jitter: 0 };

    const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
    const jitter = pings.length > 1
      ? Math.sqrt(pings.map(p => Math.pow(p - avgPing, 2)).reduce((a, b) => a + b, 0) / pings.length)
      : 0;

    return { ping: Math.round(avgPing), jitter: Math.round(jitter) };
  }, []);

  // 단일 다운로드 요청
  const downloadChunk = useCallback(async (size: number): Promise<{ bytes: number; time: number }> => {
    const start = performance.now();
    try {
      const response = await fetch(`${TEST_DOWNLOAD_URL}${size}&_=${Date.now()}${Math.random()}`, {
        cache: 'no-store',
        signal: abortControllerRef.current?.signal,
      });
      const blob = await response.blob();
      const end = performance.now();
      return { bytes: blob.size, time: (end - start) / 1000 };
    } catch {
      return { bytes: 0, time: 0 };
    }
  }, []);

  // 다운로드 속도 테스트 (병렬 + 워밍업)
  const testDownload = useCallback(async (): Promise<number> => {
    // 워밍업 (TCP 연결 확립, slow start 통과)
    await Promise.all([
      downloadChunk(100000),
      downloadChunk(100000),
    ]);
    setProgress(35);

    // 본 측정: 병렬 4연결 × 3라운드, 큰 파일
    const rounds = [10000000, 10000000, 25000000]; // 10MB, 10MB, 25MB
    const samples: number[] = [];

    for (let r = 0; r < rounds.length; r++) {
      const size = rounds[r];
      const parallel = 4;
      const results = await Promise.all(
        Array.from({ length: parallel }, () => downloadChunk(size))
      );

      const validResults = results.filter(x => x.time > 0);
      if (validResults.length > 0) {
        const totalBytes = validResults.reduce((s, x) => s + x.bytes, 0);
        const maxTime = Math.max(...validResults.map(x => x.time)); // 병렬이니까 가장 긴 시간 기준
        const mbps = (totalBytes * 8) / (maxTime * 1000000);
        samples.push(mbps);
        setCurrentSpeed(mbps);
      }

      setProgress(35 + ((r + 1) / rounds.length * 30));
    }

    if (samples.length === 0) return 0;
    // 가장 느린 샘플 제거하고 평균
    samples.sort((a, b) => a - b);
    const trimmed = samples.length > 1 ? samples.slice(1) : samples;
    return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
  }, [downloadChunk]);

  // 단일 업로드 요청
  const uploadChunk = useCallback(async (size: number): Promise<{ bytes: number; time: number }> => {
    const data = new Blob([new ArrayBuffer(size)]);
    const start = performance.now();
    try {
      await fetch(TEST_UPLOAD_URL, {
        method: 'POST',
        body: data,
        signal: abortControllerRef.current?.signal,
      });
      const end = performance.now();
      return { bytes: size, time: (end - start) / 1000 };
    } catch {
      return { bytes: 0, time: 0 };
    }
  }, []);

  // 업로드 속도 테스트 (병렬 + 워밍업)
  const testUpload = useCallback(async (): Promise<number> => {
    // 워밍업
    await Promise.all([
      uploadChunk(100000),
      uploadChunk(100000),
    ]);
    setProgress(70);

    // 본 측정: 병렬 3연결 × 3라운드
    const rounds = [2000000, 5000000, 5000000]; // 2MB, 5MB, 5MB
    const samples: number[] = [];

    for (let r = 0; r < rounds.length; r++) {
      const size = rounds[r];
      const parallel = 3;
      const results = await Promise.all(
        Array.from({ length: parallel }, () => uploadChunk(size))
      );

      const validResults = results.filter(x => x.time > 0);
      if (validResults.length > 0) {
        const totalBytes = validResults.reduce((s, x) => s + x.bytes, 0);
        const maxTime = Math.max(...validResults.map(x => x.time));
        const mbps = (totalBytes * 8) / (maxTime * 1000000);
        samples.push(mbps);
        setCurrentSpeed(mbps);
      }

      setProgress(70 + ((r + 1) / rounds.length * 30));
    }

    if (samples.length === 0) return 0;
    samples.sort((a, b) => a - b);
    const trimmed = samples.length > 1 ? samples.slice(1) : samples;
    return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
  }, [uploadChunk]);

  // 전체 테스트 실행
  const runTest = useCallback(async () => {
    abortControllerRef.current = new AbortController();
    setState('testing');
    setProgress(0);
    setCurrentSpeed(0);
    setResult(null);

    try {
      // Ping 테스트
      setPhase('ping');
      const { ping, jitter } = await testPing();

      // 다운로드 테스트
      setPhase('download');
      const download = await testDownload();

      // 업로드 테스트
      setPhase('upload');
      const upload = await testUpload();

      const newResult: TestResult = {
        download: Math.round(download * 100) / 100,
        upload: Math.round(upload * 100) / 100,
        ping,
        jitter,
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev.slice(0, 4)]);
      setState('complete');
    } catch {
      setState('idle');
    }
  }, [testPing, testDownload, testUpload]);

  // 테스트 중지
  const stopTest = useCallback(() => {
    abortControllerRef.current?.abort();
    setState('idle');
    setProgress(0);
    setCurrentSpeed(0);
  }, []);

  // 속도 등급 판정
  const getSpeedGrade = (download: number): { grade: string; color: string; description: string } => {
    if (download >= 100) return { grade: '최상', color: 'text-green-500', description: '4K 스트리밍, 대용량 다운로드에 최적' };
    if (download >= 50) return { grade: '상', color: 'text-blue-500', description: 'HD 스트리밍, 화상회의에 적합' };
    if (download >= 25) return { grade: '중상', color: 'text-cyan-500', description: '일반적인 스트리밍, 게임에 적합' };
    if (download >= 10) return { grade: '중', color: 'text-yellow-500', description: '웹 브라우징, SD 스트리밍 가능' };
    if (download >= 5) return { grade: '중하', color: 'text-orange-500', description: '기본적인 웹 사용 가능' };
    return { grade: '하', color: 'text-red-500', description: '느린 연결, 개선 필요' };
  };

  const phaseLabels: Record<TestPhase, string> = {
    ping: '응답 시간 측정 중...',
    download: '다운로드 속도 측정 중...',
    upload: '업로드 속도 측정 중...',
  };

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-6">
        {/* 메인 속도계 */}
        <div className="text-center mb-6">
          <div className="relative w-48 h-48 mx-auto mb-4">
            {/* 배경 원 */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-700"
              />
              {/* 진행 원 */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${progress * 2.83} 283`}
                className={cn(
                  'transition-all duration-300',
                  phase === 'ping' && 'text-purple-500',
                  phase === 'download' && 'text-blue-500',
                  phase === 'upload' && 'text-green-500',
                )}
              />
            </svg>
            {/* 중앙 텍스트 */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {state === 'testing' ? (
                <>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {currentSpeed.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">Mbps</span>
                </>
              ) : result ? (
                <>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {result.download}
                  </span>
                  <span className="text-sm text-gray-500">Mbps</span>
                </>
              ) : (
                <span className="text-gray-400 dark:text-gray-500">시작</span>
              )}
            </div>
          </div>

          {/* 상태 텍스트 */}
          {state === 'testing' && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {phaseLabels[phase]}
            </p>
          )}

          {/* 버튼 */}
          {state === 'idle' && (
            <Button onClick={runTest} size="lg">
              속도 측정 시작
            </Button>
          )}
          {state === 'testing' && (
            <Button onClick={stopTest} variant="secondary" size="lg">
              측정 중지
            </Button>
          )}
          {state === 'complete' && (
            <Button onClick={runTest} size="lg">
              다시 측정
            </Button>
          )}
        </div>

        {/* 결과 표시 */}
        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {result.download}
                </div>
                <div className="text-xs text-gray-500">다운로드 (Mbps)</div>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {result.upload}
                </div>
                <div className="text-xs text-gray-500">업로드 (Mbps)</div>
              </div>
              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {result.ping}
                </div>
                <div className="text-xs text-gray-500">핑 (ms)</div>
              </div>
              <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {result.jitter}
                </div>
                <div className="text-xs text-gray-500">지터 (ms)</div>
              </div>
            </div>

            {/* 등급 표시 */}
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className={cn('text-lg font-bold', getSpeedGrade(result.download).color)}>
                인터넷 속도: {getSpeedGrade(result.download).grade}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {getSpeedGrade(result.download).description}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* 히스토리 */}
      {history.length > 0 && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            측정 기록
          </h3>
          <div className="space-y-2">
            {history.map((h, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-sm p-2 bg-gray-50 dark:bg-gray-800/50 rounded"
              >
                <span className="text-gray-500">#{history.length - idx}</span>
                <span>↓ {h.download} Mbps</span>
                <span>↑ {h.upload} Mbps</span>
                <span>{h.ping} ms</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 설명 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          측정 항목 설명
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600 dark:text-gray-400">
          <div>
            <strong className="text-blue-600 dark:text-blue-400">다운로드 속도</strong>
            <p>인터넷에서 데이터를 받는 속도. 스트리밍, 다운로드에 영향.</p>
          </div>
          <div>
            <strong className="text-green-600 dark:text-green-400">업로드 속도</strong>
            <p>인터넷으로 데이터를 보내는 속도. 영상통화, 업로드에 영향.</p>
          </div>
          <div>
            <strong className="text-purple-600 dark:text-purple-400">핑 (Ping)</strong>
            <p>서버 응답 시간. 낮을수록 좋음. 게임, 화상회의에 중요.</p>
          </div>
          <div>
            <strong className="text-orange-600 dark:text-orange-400">지터 (Jitter)</strong>
            <p>핑의 변동 폭. 낮을수록 안정적인 연결.</p>
          </div>
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📶 인터넷 속도 테스트란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">인터넷 속도 테스트는 다운로드, 업로드, 응답 시간(핑)을 측정하는 도구입니다.</strong>{' '}
          <strong>Cloudflare의 속도 측정용 서버</strong>와 실제로 데이터를 주고받아 속도를 계산합니다.
          다운로드는 최대 <strong>25MB</strong>, 업로드는 최대 <strong>5MB</strong> 크기의 데이터를 여러 연결로 동시에 전송해 실제 사용 환경에 가까운 결과를 제공합니다.
          별도 프로그램 설치나 회원가입 없이 브라우저에서 바로 실행되며,
          <strong>게임, 영상 스트리밍, 화상 회의</strong> 등 용도에 맞는 속도인지 확인해보세요.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>게임에는 핑(ping)</strong>이, <strong>스트리밍에는 다운로드 대역폭</strong>이 더 중요합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>속도 측정 시작</strong> 버튼을 누릅니다. 측정 전에 다른 탭의 영상이나 다운로드는 잠시 멈춰 두는 것이 좋습니다.</li>
          <li>응답 시간(핑) → 다운로드 → 업로드 순서로 자동 측정됩니다. 원형 게이지 색이 보라색, 파란색, 초록색으로 바뀌며 현재 단계를 알려줍니다.</li>
          <li>측정 중에는 가운데 숫자로 구간별 속도가 실시간 표시됩니다. 중간에 멈추고 싶으면 <strong>측정 중지</strong>를 누르면 됩니다.</li>
          <li>완료되면 다운로드·업로드(Mbps), 핑·지터(ms) 네 가지 값과 다운로드 기준 등급이 표시됩니다.</li>
          <li><strong>다시 측정</strong>을 누르면 최근 5회까지 측정 기록이 쌓여 결과를 비교할 수 있습니다. 기록은 브라우저 메모리에만 있어 새로고침하면 사라집니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 이 도구가 속도를 측정하는 방식
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>핑</strong> — 아주 작은 요청을 5번 보내 응답이 돌아오기까지 걸린 시간의 평균을 구합니다. <strong>지터</strong>는 이 5번 값이 평균에서 얼마나 흩어져 있는지(표준편차)로 계산합니다.</li>
          <li><strong>다운로드</strong> — 먼저 100KB짜리 요청 2개로 연결을 예열한 뒤, 4개 연결을 동시에 열어 10MB, 10MB, 25MB를 차례로 3라운드 받습니다. 라운드마다 받은 총 데이터를 가장 늦게 끝난 연결의 시간으로 나눠 속도를 냅니다.</li>
          <li><strong>업로드</strong> — 같은 방식으로 예열 후 3개 연결로 2MB, 5MB, 5MB를 3라운드 보냅니다.</li>
          <li><strong>최종 값</strong> — 3개 라운드 중 가장 느린 값을 버리고 나머지 2개의 평균을 결과로 표시합니다. 일시적인 끊김 하나가 전체 결과를 끌어내리지 않도록 하기 위해서입니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          여러 연결을 동시에 쓰는 이유는 연결 하나만으로는 고속 회선의 대역폭을 다 채우기 어렵기 때문입니다.
          참고로 한 번 측정할 때 다운로드 약 180MB, 업로드 약 36MB의 데이터가 오갑니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Mbps와 MB/s는 다릅니다
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          통신사 요금제와 속도 측정 결과는 <strong>Mbps(초당 메가비트)</strong>를 쓰고, 브라우저나 게임 런처의 다운로드 창은 보통 <strong>MB/s(초당 메가바이트)</strong>를 씁니다.
          1바이트는 8비트이므로 <strong>MB/s = Mbps ÷ 8</strong>로 환산하면 됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">측정 결과</th>
                <th className="text-left py-2 px-2">이론상 최대 다운로드</th>
                <th className="text-left py-2 px-2">1GB 파일 받는 시간(이론)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">100 Mbps</td><td className="font-mono">12.5 MB/s</td><td>약 80초</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">500 Mbps</td><td className="font-mono">62.5 MB/s</td><td>약 16초</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">1,000 Mbps</td><td className="font-mono">125 MB/s</td><td>약 8초</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          실제 다운로드는 상대 서버 속도와 디스크 쓰기 속도의 영향도 받기 때문에 이 값보다 느린 경우가 많습니다.
          &quot;500Mbps인데 다운로드가 60MB/s밖에 안 나온다&quot;는 사실 정상 범위입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏷️ 결과 등급 기준
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          결과 화면의 등급은 다운로드 속도만으로 판정합니다. 업로드나 핑은 반영되지 않으니 용도에 따라 따로 확인하세요.
        </p>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><strong>최상</strong>: 100Mbps 이상</li>
          <li><strong>상</strong>: 50~100Mbps</li>
          <li><strong>중상</strong>: 25~50Mbps</li>
          <li><strong>중</strong>: 10~25Mbps</li>
          <li><strong>중하</strong>: 5~10Mbps</li>
          <li><strong>하</strong>: 5Mbps 미만</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 용도별 권장 속도
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">용도</th>
                <th className="text-left py-2 px-2">다운로드</th>
                <th className="text-left py-2 px-2">핑</th>
                <th className="text-left py-2 px-2">비고</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">웹 브라우징</td><td className="font-mono">5+ Mbps</td><td>100ms 이하</td><td>일반 사용</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HD 스트리밍</td><td className="font-mono">25+ Mbps</td><td>50ms 이하</td><td>넷플릭스 1080p</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4K 스트리밍</td><td className="font-mono">50+ Mbps</td><td>50ms 이하</td><td>유튜브 4K</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">온라인 게임</td><td className="font-mono">10+ Mbps</td><td>30ms 이하</td><td>핑이 더 중요</td></tr>
              <tr><td className="py-2 px-2 font-medium">화상 회의</td><td className="font-mono">10+ Mbps</td><td>50ms 이하</td><td>업로드도 중요</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          위 수치는 기기 한 대 기준의 일반적인 가이드라인이며 서비스마다 요구 사양이 다를 수 있으니 참고용으로만 보세요.
          여러 명이 동시에 쓰는 집이라면 사용 중인 기기 수만큼 필요한 대역폭을 더해서 생각하는 것이 현실적입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📖 측정 항목이 각각 뜻하는 것
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          속도라고 하면 보통 다운로드 숫자만 보지만, 체감 품질을 결정하는 건 상황마다 다릅니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">의미</th>
                <th className="text-left py-2 px-2">낮으면(나쁘면) 생기는 일</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">다운로드</td><td>받아오는 속도</td><td>영상 화질 저하, 버퍼링</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">업로드</td><td>보내는 속도</td><td>화상회의에서 내 화면이 깨짐, 파일 전송 지연</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">핑(지연)</td><td>왕복 응답 시간</td><td>게임 조작 밀림, 통화 어색함</td></tr>
              <tr><td className="py-1.5 px-2 font-medium">지터</td><td>핑의 흔들림 폭</td><td>음성 끊김, 순간적인 랙</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          <strong>게임이 렉 걸린다</strong>면 대역폭보다 핑과 지터를 봐야 합니다.
          1Gbps 회선이어도 핑이 100ms를 넘으면 조작이 밀리고, 반대로 50Mbps여도 핑이 20ms면 쾌적합니다.
          <strong>화상회의에서 내 얼굴만 깨진다</strong>면 업로드 속도가 원인인 경우가 대부분입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 속도가 안 나올 때 확인 순서
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          회선 자체보다 집 안 환경이 병목인 경우가 훨씬 많습니다. 위에서부터 순서대로 확인해 보세요.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>유선으로 다시 측정</strong> — 와이파이는 환경에 따라 손실이 큽니다. 유선에서 정상이면 회선이 아니라 무선 문제입니다.</li>
          <li><strong>공유기 사양 확인</strong> — 기가 회선인데 공유기 포트가 100Mbps라면 절대 그 이상 나오지 않습니다. 오래된 공유기에서 흔한 원인입니다.</li>
          <li><strong>랜선 등급</strong> — 카테고리 5(CAT5) 케이블은 100Mbps까지입니다. 기가 속도를 내려면 CAT5e 이상이 필요합니다.</li>
          <li><strong>2.4GHz vs 5GHz</strong> — 2.4GHz는 멀리 가지만 느리고 간섭이 많습니다. 공유기 근처라면 5GHz로 연결하세요.</li>
          <li><strong>동시 사용량</strong> — 가족이 4K 영상을 보고 있거나 클라우드 백업이 돌고 있으면 대역폭을 나눠 쓰게 됩니다.</li>
          <li><strong>측정 시간대</strong> — 저녁 시간대는 지역 전체가 혼잡해 평소보다 느릴 수 있습니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          위를 모두 확인했는데도 약정 속도의 절반에 못 미친다면 통신사에 점검을 요청할 근거가 됩니다.
          측정 결과를 시간대별로 몇 번 남겨두면 상담이 수월합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 속도 개선 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>유선 연결</strong>: WiFi보다 유선(이더넷) 연결이 더 빠르고 안정적</li>
          <li><strong>공유기 위치</strong>: 장애물 없는 중앙에 배치, 바닥보다 높은 곳 권장</li>
          <li><strong>채널 변경</strong>: 5GHz WiFi 사용 또는 덜 혼잡한 채널로 변경</li>
          <li><strong>시간대</strong>: 피크 시간(저녁)을 피해 테스트하면 더 정확한 결과</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 측정의 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>핑이 게임 화면 값보다 높게 나올 수 있음</strong> — 이 도구의 핑은 브라우저에서 보낸 HTTP 요청의 왕복 시간이라 요청 처리 시간까지 포함됩니다. 명령 프롬프트의 ping이나 게임 내 표시 값과 직접 비교하기보다는, 같은 도구로 여러 번 측정해 변화를 보는 용도로 쓰세요.</li>
          <li><strong>측정 대상은 Cloudflare 서버까지의 경로</strong> — 게임 서버나 해외 사이트 등 다른 목적지까지의 속도는 경로가 달라 결과와 차이가 날 수 있습니다.</li>
          <li><strong>기기 성능의 영향</strong> — 오래된 스마트폰이나 탭이 많이 열린 브라우저에서는 기기가 데이터를 처리하는 속도가 먼저 한계에 걸려 회선보다 낮게 나올 수 있습니다.</li>
          <li><strong>VPN·보안 프로그램</strong> — VPN, 프록시, 일부 백신의 웹 검사 기능이 켜져 있으면 경유 과정 때문에 속도가 낮게 측정됩니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '다운로드 속도와 업로드 속도가 다른 이유는?',
            answer: '대부분의 가정용 인터넷은 비대칭(ADSL, 케이블) 방식으로, 다운로드에 더 많은 대역폭을 할당합니다. 대칭(기가) 회선이 아니면 업로드가 느린 것이 정상입니다.',
          },
          {
            question: '핑(Ping)과 지터(Jitter)의 차이는?',
            answer: '핑은 서버 응답 시간의 평균이고, 지터는 핑의 변동 폭입니다. 게임이나 화상통화에서는 핑뿐 아니라 지터도 낮아야 끊김이 없습니다.',
          },
          {
            question: '측정 결과가 약정 속도보다 낮아요',
            answer: '약정 속도는 이론상 최대치입니다. WiFi 손실, 라우터 성능, 서버 거리, 네트워크 혼잡 등으로 70-90% 수준이 일반적입니다. 유선 연결로 다시 테스트해보세요.',
          },
          {
            question: '기가 인터넷인데 100Mbps 정도만 나와요.',
            answer: '공유기 포트나 랜선이 100Mbps 규격일 가능성이 높습니다. 기가 속도를 내려면 공유기가 기가비트 포트를 지원해야 하고 랜선도 CAT5e 이상이어야 합니다.',
          },
          {
            question: '모바일 데이터로 측정해도 되나요?',
            answer: '가능하지만 한 번 측정할 때 약 200MB 이상의 데이터가 사용됩니다. 데이터 요금제가 넉넉하지 않다면 와이파이 환경에서 측정하거나 측정 횟수를 줄이는 것이 좋습니다.',
          },
        ]}
      />
    </div>
  );
}
