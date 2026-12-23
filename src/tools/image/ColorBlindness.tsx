'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

type ColorBlindType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

const colorBlindTypes: { type: ColorBlindType; name: string; description: string }[] = [
  { type: 'protanopia', name: '적색맹 (Protanopia)', description: '빨간색을 인식하지 못함' },
  { type: 'deuteranopia', name: '녹색맹 (Deuteranopia)', description: '녹색을 인식하지 못함' },
  { type: 'tritanopia', name: '청색맹 (Tritanopia)', description: '파란색을 인식하지 못함' },
  { type: 'achromatopsia', name: '전색맹 (Achromatopsia)', description: '색을 전혀 인식하지 못함' },
];

// 색맹 시뮬레이션 매트릭스
const matrices: Record<ColorBlindType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

function applyColorBlindness(imageData: ImageData, type: ColorBlindType): ImageData {
  const data = imageData.data;
  const matrix = matrices[type];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    data[i] = Math.min(255, matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b);
    data[i + 1] = Math.min(255, matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b);
    data[i + 2] = Math.min(255, matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b);
  }

  return imageData;
}

export function ColorBlindness() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<ColorBlindType>('deuteranopia');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const processImage = useCallback((imageSrc: string, type: ColorBlindType) => {
    setIsProcessing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const processed = applyColorBlindness(imageData, type);
      ctx.putImageData(processed, 0, 0);

      setProcessedImage(canvas.toDataURL('image/png'));
      setIsProcessing(false);
    };
    img.src = imageSrc;
  }, []);

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setOriginalImage(result);
      processImage(result, selectedType);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith('image/'));
    if (file) loadImageFile(file);
  };

  const handleTypeChange = (type: ColorBlindType) => {
    setSelectedType(type);
    if (originalImage) {
      processImage(originalImage, type);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.download = `colorblind-${selectedType}.png`;
    link.href = processedImage;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* 이미지 업로드 */}
      <Card variant="bordered" className="p-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDragOver}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-500'
          }`}
        >
          {originalImage ? (
            <p className="text-sm text-gray-500">클릭하거나 드래그하여 다른 이미지 선택</p>
          ) : (
            <>
              <p className="text-gray-500 mb-2">이미지를 클릭하거나 드래그하여 업로드</p>
              <p className="text-xs text-gray-400">PNG, JPG, WebP 지원</p>
            </>
          )}
        </div>
      </Card>

      {/* 색맹 타입 선택 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">색맹 유형 선택</h3>
        <div className="grid grid-cols-2 gap-2">
          {colorBlindTypes.map((item) => (
            <button
              key={item.type}
              onClick={() => handleTypeChange(item.type)}
              className={`p-3 rounded-lg border text-left transition-all ${
                selectedType === item.type
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="text-sm font-medium text-gray-800 dark:text-white">{item.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* 이미지 비교 */}
      {originalImage && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">원본</h3>
            <img src={originalImage} alt="Original" className="w-full rounded-lg" />
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {colorBlindTypes.find((t) => t.type === selectedType)?.name} 시뮬레이션
            </h3>
            {isProcessing ? (
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">처리 중...</span>
              </div>
            ) : processedImage ? (
              <img src={processedImage} alt="Simulated" className="w-full rounded-lg" />
            ) : null}
          </Card>
        </div>
      )}

      {/* 다운로드 버튼 */}
      {processedImage && (
        <Button onClick={handleDownload} className="w-full">
          시뮬레이션 이미지 다운로드
        </Button>
      )}

      {/* 숨김 캔버스 */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 설명 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 색맹이 있는 사람들이 이미지를 어떻게 보는지 시뮬레이션합니다</p>
        <p>• 웹/앱 디자인 시 접근성 검토에 활용하세요</p>
        <p>• 이미지는 서버로 전송되지 않습니다</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          👁️ 색맹 시뮬레이터란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">색각 이상자가 이미지/디자인을 어떻게 보는지 시뮬레이션하는 도구.</strong>{' '}
          웹사이트, 앱, 인포그래픽을 디자인할 때 <strong>색맹 사용자</strong>도 정보를 정확히 인식할 수 있는지 확인하는
          <strong>접근성(Accessibility) 검토</strong>에 필수입니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          헥스 코드 몇 개를 넣어 비교하는 색상 시뮬레이터와 달리, 이 도구는 <strong>완성된 이미지 전체</strong>를 변환합니다.
          팔레트에서는 분명히 달라 보이던 색도 실제 화면에서는 얇은 선, 작은 글자, 인접한 영역과 맞닿으면서 섞여 보일 수 있습니다.
          이런 문제는 결과물 전체를 봐야 드러나기 때문에, 원본과 시뮬레이션 이미지를 나란히 띄워 바로 비교할 수 있게 했습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>업로드 영역을 클릭하거나 이미지를 끌어다 놓아 선택합니다. PNG, JPG, WebP 등 브라우저에서 열 수 있는 형식이면 됩니다.</li>
          <li>기본값인 <strong>녹색맹(Deuteranopia)</strong> 시뮬레이션이 바로 적용됩니다.</li>
          <li>적색맹, 청색맹, 전색맹 중 하나를 누르면 같은 이미지가 해당 유형으로 다시 변환됩니다.</li>
          <li>왼쪽 원본과 오른쪽 시뮬레이션을 비교하며 범례, 상태 색상, 강조 표시가 여전히 구분되는지 확인합니다.</li>
          <li><strong>시뮬레이션 이미지 다운로드</strong> 버튼으로 결과를 PNG로 저장해 팀원과 공유합니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖼️ 실제 이미지로 확인하면 좋은 경우
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>차트·대시보드</strong> — 막대나 파이 조각이 범례와 제대로 연결되는지, 밝기가 비슷한 두 계열이 하나로 합쳐 보이지 않는지</li>
          <li><strong>지도·히트맵</strong> — 낮음에서 높음으로 가는 색상 단계가 순서대로 읽히는지, 지역 경계선이 보이는지</li>
          <li><strong>인포그래픽·발표 자료</strong> — 색으로 묶은 그룹과 강조 박스가 여전히 눈에 띄는지</li>
          <li><strong>UI 스크린샷</strong> — 오류/성공 메시지, 토글의 켜짐/꺼짐, 선택된 탭을 색상 없이도 구분할 수 있는지</li>
          <li><strong>상품 사진</strong> — 색상 옵션별 차이가 보이는지, 색상명을 텍스트로 따로 적어야 하는지</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 색맹의 종류
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">적록 색맹</strong> — 남성 <strong>약 8%</strong>, 여성 약 0.5%. 빨강/초록 구별 곤란. <strong>Protanopia</strong>(적색맹), <strong>Deuteranopia</strong>(녹색맹)</li>
          <li><strong className="text-gray-900 dark:text-white">청황 색맹</strong> — <strong>Tritanopia</strong>. 파랑/노랑 구별 곤란. 적록 색맹보다 드뭄</li>
          <li><strong className="text-gray-900 dark:text-white">전색맹</strong> — <strong>Achromatopsia</strong>. 색 구별 불가, 모두 회색 톤. 매우 드뭄</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          적색맹은 빨간색이 어둡게 보이는 경향이 있어, 어두운 배경 위의 빨간 글씨는 거의 사라진 것처럼 보일 수 있습니다.
          녹색맹은 밝기는 대체로 유지되지만 빨강·주황·초록이 비슷한 갈색·노란 계열로 몰립니다.
          전색맹 모드는 밝기 정보만 남기기 때문에, 색 없이도 대비가 충분한지 점검하는 용도로도 쓸 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 실무에서 자주 걸리는 사례
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          색각 이상 사용자가 실제로 불편을 겪는 지점은 대부분 <strong>색 하나에만 의미를 실은 경우</strong>입니다.
          아래는 흔하면서도 고치기 쉬운 사례들입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">상황</th>
                <th className="text-left py-2 px-2">문제</th>
                <th className="text-left py-2 px-2">해결</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">입력 오류 표시</td><td>테두리만 빨갛게</td><td>아이콘 + 오류 문구 추가</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">상태 배지</td><td>초록=정상, 빨강=장애</td><td>텍스트 라벨 함께 표기</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">꺾은선 그래프</td><td>선 색으로만 구분</td><td>실선·점선 + 마커 모양</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">주가·증감 표시</td><td>빨강·초록 화살표</td><td>▲▼ 기호와 수치 병기</td></tr>
              <tr><td className="py-1.5 px-2">필수 입력 항목</td><td>빨간 별표만</td><td>&quot;필수&quot; 텍스트 명시</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          가장 간단한 자가 점검법은 <strong>화면을 흑백으로 놓고 보는 것</strong>입니다.
          흑백에서도 구분되는 디자인이면 대부분의 색각 이상에서도 문제없이 읽힙니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎨 접근성 디자인 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>색상만으로 정보 전달 금지</strong> — 패턴, 아이콘, 텍스트 함께 사용</li>
          <li><strong>빨강-초록 대신 파랑-주황</strong> 조합이 더 구별하기 쉬움</li>
          <li>그래프엔 <strong>점선/마커</strong> 등 시각적 구분 추가</li>
          <li><strong>명도 대비</strong> 확보 — WCAG 기준 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">4.5:1</code> 이상</li>
          <li>별도의 색상 범례 대신 <strong>선이나 막대 바로 옆에 라벨</strong>을 붙이기</li>
          <li>지도·히트맵 색상 단계마다 <strong>명도를 다르게</strong> 줘서 흑백에서도 순서가 유지되게 하기</li>
        </ul>
        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 접근성 체크</p>
          <p className="text-blue-800 dark:text-blue-300">
            전 세계 인구 <strong>약 4.5%</strong>가 색각 이상. 디자인 완료 전 <strong>적록 색맹</strong> 모드로 한 번 확인해 보세요.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 시뮬레이션의 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>각 픽셀의 RGB 값에 <strong>고정된 변환 행렬</strong>을 곱하는 단순화된 모델이라, 실제 지각을 그대로 재현한 것이 아니라 근사치입니다.</li>
          <li>각 모드는 원뿔세포 한 종류가 완전히 없는 경우를 가정합니다. 기능이 약해진 정도인 <strong>이상 삼색형 색각(색약)</strong>은 따로 표현하지 않으며, 이런 분들은 보통 결과보다 덜 극단적으로 봅니다.</li>
          <li>모니터 색 보정, 화면 밝기, 주변 조명에 따라 같은 사람이라도 색이 다르게 보일 수 있습니다.</li>
          <li>결과는 위험한 부분을 미리 찾아내는 <strong>디자인 검토 참고용</strong>으로 활용하고, 중요한 서비스라면 실제 색각 이상 사용자의 피드백도 함께 받아보세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '이 시뮬레이터로 색맹 여부를 진단할 수 있나요?',
            answer: '아닙니다. 이 도구는 색맹인 사람이 어떻게 보는지 시뮬레이션하는 용도입니다. 색맹 진단은 안과에서 이시하라 검사 등을 통해 확인할 수 있습니다.',
          },
          {
            question: '업로드한 이미지는 안전한가요?',
            answer: '네, 모든 이미지 처리는 브라우저에서 로컬로 수행되며 서버로 전송되지 않습니다. 개인 정보가 유출될 걱정이 없습니다.',
          },
          {
            question: '어떤 유형부터 확인하는 게 좋나요?',
            answer: '적록 색맹(Protanopia, Deuteranopia)입니다. 전체 색각 이상자의 대부분을 차지하므로 이 두 가지에서 정보가 구분되면 상당 부분 해결됩니다.',
          },
          {
            question: '다운로드되는 파일은 어떤 형식인가요?',
            answer: '원본과 같은 픽셀 크기의 PNG로 저장되며, 파일 이름에 선택한 유형이 들어갑니다(예: colorblind-deuteranopia.png). JPG를 올려도 결과는 PNG로 저장됩니다.',
          },
          {
            question: '투명 배경 PNG도 사용할 수 있나요?',
            answer: '네. 색상 값만 변환하고 알파(투명도) 채널은 그대로 두기 때문에, 배경이 투명한 로고나 아이콘도 결과물에서 투명하게 유지됩니다.',
          },
        ]}
      />
    </div>
  );
}
