'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
const speeds = [
  { label: '10 Mbps (일반 인터넷)', mbps: 10 },
  { label: '100 Mbps (고속 인터넷)', mbps: 100 },
  { label: '1 Gbps (기가 인터넷)', mbps: 1000 },
  { label: '5G 평균 (200 Mbps)', mbps: 200 },
  { label: 'USB 2.0 (480 Mbps)', mbps: 480 },
  { label: 'USB 3.0 (5 Gbps)', mbps: 5000 },
];

export function FileSizeCalculator() {
  const [inputValue, setInputValue] = useState('1');
  const [inputUnit, setInputUnit] = useState('GB');
  const [results, setResults] = useState<{ unit: string; value: string }[]>([]);
  const [downloadTimes, setDownloadTimes] = useState<{ speed: string; time: string }[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const convertToBytes = (value: number, unit: string): number => {
    const index = units.indexOf(unit);
    return value * Math.pow(1024, index);
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 1) return `${Math.round(seconds * 1000)} ms`;
    if (seconds < 60) return `${seconds.toFixed(1)} 초`;
    if (seconds < 3600) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.round(seconds % 60);
      return `${mins}분 ${secs}초`;
    }
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return `${hours}시간 ${mins}분`;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const value = parseFloat(inputValue);
      if (isNaN(value) || value < 0) {
        setResults([]);
        setDownloadTimes([]);
        return;
      }

      const bytes = convertToBytes(value, inputUnit);

      // 단위 변환 결과
      const newResults = units.map((unit) => {
        const index = units.indexOf(unit);
        const converted = bytes / Math.pow(1024, index);
        let formatted: string;
        if (converted < 0.01 && converted > 0) {
          formatted = converted.toExponential(2);
        } else {
          formatted = converted.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
        }
        return { unit, value: formatted };
      });
      setResults(newResults);

      // 다운로드 시간 계산
      const newDownloadTimes = speeds.map(({ label, mbps }) => {
        const bytesPerSecond = (mbps * 1000000) / 8;
        const seconds = bytes / bytesPerSecond;
        return { speed: label, time: formatTime(seconds) };
      });
      setDownloadTimes(newDownloadTimes);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue, inputUnit]);

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              파일 크기
            </label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
              min="0"
              step="any"
            />
          </div>
          <div className="w-24">
            <select
              value={inputUnit}
              onChange={(e) => setInputUnit(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {results.length > 0 && (
        <>
          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              단위 변환
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {results.map(({ unit, value }) => (
                <div
                  key={unit}
                  className={`p-3 rounded-lg ${inputUnit === unit ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-50 dark:bg-gray-800'}`}
                >
                  <div className="text-xs text-gray-500 dark:text-gray-400">{unit}</div>
                  <div className="font-mono font-medium flex items-center gap-1">
                    {value}
                    <CopyButton text={value} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              예상 다운로드 시간
            </h3>
            <div className="space-y-2">
              {downloadTimes.map(({ speed, time }) => (
                <div key={speed} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{speed}</span>
                  <span className="font-mono font-medium">{time}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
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
          💾 파일 크기 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">파일 크기 계산기는 B, KB, MB, GB, TB, PB 단위 변환과 다운로드 예상 시간을 계산합니다.</strong>{' '}
          컴퓨터에서 사용하는 <strong>이진 단위(1024 기준)</strong>를 적용하여 정확한 변환값을 제공합니다.
          <strong>대용량 파일 전송, 저장장치 용량 계획, 클라우드 스토리지 관리</strong> 등에 필수적인 도구입니다.
          일반 인터넷부터 <strong>기가 인터넷, USB 전송 속도</strong>까지 다양한 환경을 지원합니다.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 주의</p>
          <p className="text-amber-800 dark:text-amber-300"><strong>1 KB = 1024 B</strong>(이진)와 <strong>1 KB = 1000 B</strong>(십진)는 다릅니다. HDD 제조사는 십진을, OS는 이진을 사용합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>파일 크기 입력</strong>: 숫자 칸에 크기를 입력합니다. 1.5처럼 소수점도 입력할 수 있습니다.</li>
          <li><strong>단위 선택</strong>: 오른쪽 목록에서 B, KB, MB, GB, TB, PB 중 입력한 값의 단위를 고릅니다.</li>
          <li><strong>단위 변환 확인</strong>: 입력을 멈추면 잠시 뒤 여섯 가지 단위로 환산한 값이 한꺼번에 표시되고, 선택한 단위는 파란색으로 강조됩니다.</li>
          <li><strong>값 복사</strong>: 각 결과 옆의 복사 버튼을 누르면 해당 숫자를 바로 붙여넣을 수 있습니다.</li>
          <li><strong>전송 시간 비교</strong>: 아래쪽에서 10 Mbps, 100 Mbps, 1 Gbps 인터넷, 5G 평균(200 Mbps), USB 2.0, USB 3.0 기준 예상 소요 시간을 비교합니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 단위별 정확한 바이트 수 (이진 vs 십진)
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          단위가 한 단계 올라갈 때마다 이진과 십진의 차이가 약 2.4%씩 더 벌어집니다.
          KB 수준에서는 무시해도 될 정도지만, TB 단위에서는 거의 10%에 가까워집니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">단위</th>
                <th className="text-left py-2 px-2">이진 (1024 기준)</th>
                <th className="text-left py-2 px-2">십진 (1000 기준)</th>
                <th className="text-left py-2 px-2">차이</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">KB</td><td className="font-mono">1,024 B</td><td className="font-mono">1,000 B</td><td>약 2.4%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">MB</td><td className="font-mono">1,048,576 B</td><td className="font-mono">1,000,000 B</td><td>약 4.9%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">GB</td><td className="font-mono">1,073,741,824 B</td><td className="font-mono">1,000,000,000 B</td><td>약 7.4%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">TB</td><td className="font-mono">1,099,511,627,776 B</td><td className="font-mono">1,000,000,000,000 B</td><td>약 10.0%</td></tr>
              <tr><td className="py-1.5 px-2 font-medium">PB</td><td className="font-mono">1,125,899,906,842,624 B</td><td className="font-mono">1,000,000,000,000,000 B</td><td>약 12.6%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          이 계산기는 이진 기준을 사용하므로 1 GB를 입력하면 내부적으로 1,073,741,824바이트로 계산합니다.
          제조사 표기처럼 십진 기준 값을 알고 싶다면 B 단위로 바이트 수를 직접 입력해 비교해 보세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 파일 크기 단위표
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">단위</th>
                <th className="text-left py-2 px-2">크기 (이진)</th>
                <th className="text-left py-2 px-2">예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">KB</td><td className="font-mono">1,024 B</td><td>작은 텍스트 문서</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">MB</td><td className="font-mono">1,024 KB</td><td>고해상도 사진, MP3</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">GB</td><td className="font-mono">1,024 MB</td><td>영화 1편, 게임</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">TB</td><td className="font-mono">1,024 GB</td><td>외장하드, 대용량 백업</td></tr>
              <tr><td className="py-2 px-2 font-medium">PB</td><td className="font-mono">1,024 TB</td><td>데이터센터, 클라우드</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 1TB 하드가 931GB로 보이는 이유
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          같은 &quot;GB&quot;라는 표기를 두 가지 다른 의미로 쓰기 때문입니다.
          저장장치 제조사는 <strong>1,000 단위(십진)</strong>로, 윈도우 같은 운영체제는 <strong>1,024 단위(이진)</strong>로 계산합니다.
          용량이 커질수록 이 차이는 벌어집니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">표기 용량</th>
                <th className="text-left py-2 px-2">실제 바이트</th>
                <th className="text-left py-2 px-2">OS 표시</th>
                <th className="text-left py-2 px-2">차이</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">128 GB</td><td className="font-mono">128,000,000,000</td><td className="font-mono">약 119 GB</td><td>약 7%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">512 GB</td><td className="font-mono">512,000,000,000</td><td className="font-mono">약 477 GB</td><td>약 7%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">1 TB</td><td className="font-mono">1,000,000,000,000</td><td className="font-mono">약 931 GB</td><td>약 7%</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">4 TB</td><td className="font-mono">4,000,000,000,000</td><td className="font-mono">약 3,725 GB</td><td>약 7%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          혼동을 줄이려고 이진 단위에는 <strong>KiB, MiB, GiB</strong>(키비바이트·메비바이트·기비바이트)라는 별도 표기가 있습니다.
          1 GiB = 1,073,741,824 B이고 1 GB = 1,000,000,000 B입니다. 다만 실제로는 대부분 GB로 뭉뚱그려 쓰고 있어
          <strong>어느 기준인지 문맥으로 판단</strong>해야 합니다. 여기에 포맷 시 파일시스템이 차지하는 영역까지 더해지면 실제 사용 가능 용량은 조금 더 줄어듭니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 Mbps와 MB/s — 8배 차이
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          인터넷 속도는 <strong>비트(bit)</strong>, 파일 크기는 <strong>바이트(byte)</strong> 단위입니다.
          1바이트가 8비트이므로, 회선 속도를 8로 나눠야 실제 다운로드 속도가 나옵니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">회선 속도</th>
                <th className="text-left py-2 px-2">이론상 최대</th>
                <th className="text-left py-2 px-2">1GB 다운로드 (이론)</th>
                <th className="text-left py-2 px-2">현실적 소요</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">100 Mbps</td><td className="font-mono">12.5 MB/s</td><td>약 1분 20초</td><td>약 1분 40초~2분</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">500 Mbps</td><td className="font-mono">62.5 MB/s</td><td>약 16초</td><td>약 20~25초</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">1 Gbps</td><td className="font-mono">125 MB/s</td><td>약 8초</td><td>약 10~13초</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          실제로는 프로토콜 오버헤드, 서버 응답 속도, 공유기 성능, 저장장치 쓰기 속도 등이 겹쳐
          <strong>공칭 속도의 70~80% 정도</strong>가 나오는 것이 일반적입니다. 기가 인터넷인데 속도가 안 나온다면
          회선보다 공유기나 랜선(카테고리 5e 이상 필요)이 병목인 경우가 많습니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          참고로 위 표의 이론값은 1 GB를 10억 바이트로 본 수치입니다. 이 계산기는 1 GB를 1,073,741,824바이트로 계산하므로
          100 Mbps 기준 약 1분 26초, 1 Gbps 기준 약 8.6초로 조금 더 길게 표시됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ 이런 때 쓰면 좋아요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>대용량 파일 주고받기 전</strong>: 영상 원본이나 압축 파일을 보내기 전에 회선 속도별로 얼마나 걸릴지 미리 가늠할 수 있습니다.</li>
          <li><strong>USB 백업 계획</strong>: 같은 용량을 USB 2.0과 USB 3.0으로 옮길 때 이론상 시간이 약 10배 차이 나는 것을 바로 비교할 수 있습니다.</li>
          <li><strong>저장공간·요금제 선택</strong>: 사진, 영상 용량을 GB·TB로 환산해 외장하드나 클라우드 요금제가 충분한지 판단할 때 유용합니다.</li>
          <li><strong>개발·서버 작업</strong>: 로그나 API 응답에 바이트 단위로 찍힌 숫자를 MB, GB로 바꿔 읽거나, 업로드 용량 제한값을 바이트로 환산할 때 쓸 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 결과를 볼 때 주의할 점
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>예상 다운로드 시간은 회선 속도를 100% 쓴다고 가정한 <strong>이론상 최소 시간</strong>입니다. 실제로는 이보다 길어진다고 보는 게 안전합니다.</li>
          <li>속도 계산에서 1 Mbps는 초당 1,000,000비트(십진)로 처리합니다. 통신 속도는 원래 십진 단위로 표기하기 때문입니다.</li>
          <li>1초 미만은 밀리초(ms)로, 값이 0.01보다 작으면 지수 표기로 표시됩니다. 예를 들어 1 B를 입력하면 GB 칸에는 9.31e-10이 나옵니다.</li>
          <li>macOS처럼 저장 용량을 십진 기준으로 보여주는 운영체제도 있으므로, 비교하려는 화면이 어느 기준인지 먼저 확인하세요.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 파일 크기 이해 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>이진 vs 십진</strong>: 1TB 하드는 1000GB(제조사), 실제 Windows에선 ~931GB(1024 기준)</li>
          <li><strong>Mbps vs MB/s</strong>: 100Mbps = 12.5MB/s (8비트 = 1바이트)</li>
          <li><strong>실제 속도</strong>: 공칭 속도의 70-80%가 실제 다운로드 속도</li>
          <li><strong>5G 참고</strong>: 이론상 10Gbps, 실제 평균 100-200Mbps 수준</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '업로드 시간도 이 결과로 알 수 있나요?',
            answer: '계산 방식은 같습니다(파일 크기 ÷ 초당 전송량). 다만 가정용 회선은 업로드 속도가 다운로드보다 낮게 설정된 경우가 있으니, 내 업로드 속도에 가까운 항목의 시간을 참고하세요. 속도를 직접 입력하는 기능은 없습니다.',
          },
          {
            question: 'USB 3.0이 빠른데 왜 예상보다 느리게 전송되나요?',
            answer: 'USB 3.0의 5Gbps는 이론상 최대치입니다. 실제로는 컨트롤러 성능, 드라이브 속도, 파일 개수 등에 영향을 받아 실제 전송 속도는 200-400MB/s 수준입니다.',
          },
          {
            question: '작은 파일 여러 개가 큰 파일 하나보다 느린 이유는?',
            answer: '파일마다 열고 닫는 처리와 메타데이터 기록이 반복되기 때문입니다. 총 용량이 같아도 파일 개수가 많으면 전송이 훨씬 오래 걸립니다. 압축해서 하나로 묶으면 크게 단축됩니다.',
          },
          {
            question: '기가 인터넷인데 속도가 안 나옵니다.',
            answer: '회선보다 공유기나 랜선이 병목인 경우가 많습니다. 기가 속도를 내려면 공유기가 기가비트 포트를 지원해야 하고 랜선도 카테고리 5e 이상이어야 합니다. 와이파이라면 유선으로 바꿔 측정해 보세요.',
          },
        ]}
      />
    </div>
  );
}
