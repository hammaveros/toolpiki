'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

type Position =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'tiled';

type OutputFormat = 'png' | 'jpeg';

interface WatermarkSettings {
  text: string;
  fontSize: number;
  color: string;
  opacity: number;
  position: Position;
  rotation: number;
}

const POSITION_GRID: { value: Position; label: string; title: string }[] = [
  { value: 'top-left', label: '↖', title: '좌상단' },
  { value: 'top-center', label: '↑', title: '상단 중앙' },
  { value: 'top-right', label: '↗', title: '우상단' },
  { value: 'middle-left', label: '←', title: '좌측 중앙' },
  { value: 'middle-center', label: '●', title: '정중앙' },
  { value: 'middle-right', label: '→', title: '우측 중앙' },
  { value: 'bottom-left', label: '↙', title: '좌하단' },
  { value: 'bottom-center', label: '↓', title: '하단 중앙' },
  { value: 'bottom-right', label: '↘', title: '우하단' },
];

function drawWatermark(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  settings: WatermarkSettings,
  outputFormat: OutputFormat
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // JPEG는 투명도를 지원하지 않으므로 흰 배경을 먼저 채운다
  if (outputFormat === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const { text, fontSize, color, opacity, position, rotation } = settings;
  if (!text) return;

  const radians = (rotation * Math.PI) / 180;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(100, opacity)) / 100;
  ctx.fillStyle = color;
  ctx.font = `${fontSize}px sans-serif`;

  if (position === 'tiled') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(radians);

    const textWidth = Math.max(ctx.measureText(text).width, fontSize);
    const gapX = textWidth + fontSize * 1.5;
    const gapY = fontSize * 3;
    const diag = Math.sqrt(canvas.width ** 2 + canvas.height ** 2);

    for (let y = -diag; y <= diag; y += gapY) {
      for (let x = -diag; x <= diag; x += gapX) {
        ctx.fillText(text, x, y);
      }
    }
  } else {
    const padding = Math.max(16, fontSize * 0.4);
    let x = canvas.width / 2;
    let y = canvas.height / 2;
    let textAlign: CanvasTextAlign = 'center';
    let textBaseline: CanvasTextBaseline = 'middle';

    if (position.includes('left')) {
      x = padding;
      textAlign = 'left';
    } else if (position.includes('right')) {
      x = canvas.width - padding;
      textAlign = 'right';
    }

    if (position.startsWith('top')) {
      y = padding;
      textBaseline = 'top';
    } else if (position.startsWith('bottom')) {
      y = canvas.height - padding;
      textBaseline = 'bottom';
    }

    ctx.textAlign = textAlign;
    ctx.textBaseline = textBaseline;
    ctx.translate(x, y);
    ctx.rotate(radians);
    ctx.fillText(text, 0, 0);
  }

  ctx.restore();
}

export function ImageWatermark() {
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [fileName, setFileName] = useState('image');

  const [text, setText] = useState('워터마크');
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState('#ffffff');
  const [opacity, setOpacity] = useState(50);
  const [position, setPosition] = useState<Position>('bottom-right');
  const [rotation, setRotation] = useState(-30);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;

      const img = new Image();
      img.onload = () => {
        setImgObj(img);
        setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);

    setFileName(file.name.replace(/\.[^/.]+$/, '') || 'image');
  }, []);

  useEffect(() => {
    if (!imgObj || !canvasRef.current) return;
    drawWatermark(
      canvasRef.current,
      imgObj,
      { text, fontSize, color, opacity, position, rotation },
      outputFormat
    );
  }, [imgObj, text, fontSize, color, opacity, position, rotation, outputFormat]);

  const handleReset = () => {
    setImgObj(null);
    setImageSize(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mime = outputFormat === 'png' ? 'image/png' : 'image/jpeg';
    const extension = outputFormat === 'png' ? 'png' : 'jpg';

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `${fileName}_watermark.${extension}`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      },
      mime,
      outputFormat === 'jpeg' ? 0.92 : undefined
    );
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="이미지 업로드"
        description="워터마크를 추가할 이미지를 선택하세요"
      />

      {imgObj && imageSize && (
        <>
          <Card variant="bordered" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 텍스트 / 스타일 설정 */}
              <div className="space-y-4">
                <Input
                  label="워터마크 텍스트"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="워터마크로 표시할 텍스트"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    글자 크기: {fontSize}px
                  </label>
                  <input
                    type="range"
                    min="12"
                    max="200"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      색상
                    </label>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full h-11 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      불투명도: {opacity}%
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={opacity}
                      onChange={(e) => setOpacity(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    회전 각도: {rotation}°
                  </label>
                  <input
                    type="range"
                    min="-90"
                    max="90"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* 위치 / 출력 설정 */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    위치
                  </label>
                  <div className="grid grid-cols-3 gap-1 w-fit">
                    {POSITION_GRID.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        title={p.title}
                        onClick={() => setPosition(p.value)}
                        className={`w-11 h-11 flex items-center justify-center rounded-lg border text-base transition-colors ${
                          position === p.value
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPosition('tiled')}
                    className={`mt-2 w-full py-2 text-sm rounded-lg border transition-colors ${
                      position === 'tiled'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                    }`}
                  >
                    🔁 타일로 반복 배치
                  </button>
                </div>

                <Select
                  label="출력 형식"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                  options={[
                    { value: 'png', label: 'PNG (투명 배경 지원)' },
                    { value: 'jpeg', label: 'JPEG (파일 크기 작음)' },
                  ]}
                />
              </div>
            </div>
          </Card>

          <Card variant="bordered" className="p-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              미리보기 ({imageSize.width} x {imageSize.height}px)
            </p>
            <div className="overflow-auto max-w-full flex justify-center bg-gray-50 dark:bg-gray-900/50 rounded-lg p-2">
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto rounded"
                style={{ maxHeight: '500px' }}
              />
            </div>
          </Card>

          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleDownload}>다운로드</Button>
            <Button variant="ghost" onClick={handleReset}>
              이미지 제거
            </Button>
          </div>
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
          🖋️ 이미지 워터마크란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">사진 위에 텍스트를 겹쳐 저작권 표시나 출처를 남기는 기능.</strong>{' '}
          <strong>글자 크기, 색상, 불투명도, 회전 각도</strong>를 자유롭게 조절할 수 있고,
          <strong>9방향 배치</strong> 또는 이미지 전체를 대각선으로 덮는 <strong>타일 반복 배치</strong>를 지원합니다.
          모든 처리는 브라우저 Canvas에서만 이루어지며, 이미지가 서버로 전송되지 않아 안전합니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          사진을 온라인에 올리는 순간 누구나 쉽게 저장하고 다시 올릴 수 있습니다. 워터마크는 이런 무단 재사용을 완전히 막지는 못하지만,
          이미지의 출처와 사용 목적을 사진 자체에 새겨 두어 도용을 번거롭게 만들고, 퍼져 나가더라도 원래 주인이 누구인지 알 수 있게 해 줍니다.
          별도의 프로그램 설치나 회원가입 없이 이미지 한 장을 올리고 문구만 입력하면 바로 결과를 확인할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>이미지 업로드</strong> — 워터마크를 넣을 사진을 한 장 선택합니다. 업로드하면 원본 크기 그대로 미리보기가 표시됩니다.</li>
          <li><strong>문구 입력</strong> — 이름, 블로그 주소, 사용 목적 등 표시할 텍스트를 입력합니다. 입력과 동시에 미리보기에 반영됩니다.</li>
          <li><strong>스타일 조절</strong> — 글자 크기(12~200px), 색상, 불투명도(5~100%), 회전 각도(-90°~90°)를 슬라이더로 맞춥니다.</li>
          <li><strong>위치 선택</strong> — 3×3 버튼 중 하나를 눌러 한 곳에 배치하거나, &lsquo;타일로 반복 배치&rsquo;를 눌러 사진 전체에 반복해서 넣습니다.</li>
          <li><strong>형식 선택 후 다운로드</strong> — PNG 또는 JPEG를 고르고 다운로드하면 &lsquo;원본파일명_watermark&rsquo; 이름으로 저장됩니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📍 배치 방식 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">방식</th>
                <th className="text-left py-2 px-2">특징</th>
                <th className="text-left py-2 px-2">적합한 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">9그리드 단일 배치</td><td>한 곳에만 표시, 사진 방해 최소</td><td>블로그, SNS 사진</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">타일 반복 배치</td><td>전체를 대각선으로 촘촘히 덮음</td><td>도용 방지, 계약서/문서 미리보기</td></tr>
              <tr><td className="py-2 px-2">회전 각도 조절</td><td>텍스트를 비스듬히 기울임</td><td>자연스러운 디자인, 위조 방지 강화</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ 이런 상황에서 유용해요
        </h2>
        <ul className="text-sm leading-relaxed space-y-3">
          <li>
            <strong className="text-gray-900 dark:text-white">신분증·서류 사본에 용도 표기</strong><br />
            신분증, 통장 사본, 사업자등록증 등을 제출할 때 &lsquo;OO 제출용, 그 외 사용 불가&rsquo;처럼 용도와 날짜를 적어 두면
            사본이 다른 곳에 악용될 가능성을 줄일 수 있습니다. 이때는 <strong>타일 반복 배치</strong>로 문서 전체를 덮어야
            특정 부분만 잘라 쓰기 어렵습니다. 단, 이름·사진 등 확인이 필요한 정보가 읽히도록 불투명도는 적당히 낮추세요.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">포트폴리오·작업 시안 공유</strong><br />
            디자인 시안, 일러스트, 사진 작품을 클라이언트나 커뮤니티에 미리 보여줄 때 작가명이나 &lsquo;SAMPLE&rsquo; 문구를 넣으면
            확정 전 결과물이 그대로 쓰이는 일을 막는 데 도움이 됩니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">중고거래 사진</strong><br />
            판매 글에 올린 실물 사진이 다른 사기 글에 재사용되는 경우가 있습니다. 닉네임과 날짜를 사진 한쪽에 넣어 두면
            본인이 직접 찍은 사진이라는 점을 보여줄 수 있고, 구매자도 사진의 출처를 확인하기 쉬워집니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">블로그·SNS 이미지</strong><br />
            직접 찍은 여행·음식 사진에 블로그 이름이나 계정명을 작게 넣어 두면, 이미지가 퍼져도 출처가 남습니다.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 워터마크 설정 가이드
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>불투명도 30~50%</strong> — 사진을 가리지 않으면서 표시가 보임</li>
          <li><strong>모서리 배치(우하단 등)</strong> — 저작권 표시용으로 가장 많이 사용</li>
          <li><strong>타일 반복 + 회전 -30°</strong> — 문서/시안 유출 방지에 효과적</li>
          <li><strong>흰색/검정 대비색</strong> — 배경 밝기에 따라 눈에 잘 띄는 색상 선택</li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 워터마크 팁</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            공유용 사진은 <strong>우하단 배치 + 불투명도 40%</strong>, 도용 방지가 중요하면 <strong>타일 반복</strong>을 사용하세요.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 효과적인 워터마크를 위한 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>
            <strong>잘라내기 쉬운 위치는 피하기</strong> — 모서리 끝에 작게 넣은 워터마크는 크롭 한 번으로 사라집니다.
            보호가 중요하다면 피사체와 겹치는 정중앙이나 타일 반복을 고려하세요.
          </li>
          <li>
            <strong>글자 크기는 이미지 해상도 기준으로</strong> — 글자 크기는 원본 픽셀 기준으로 적용됩니다.
            4000px짜리 사진에 48px 문구를 넣으면 축소해서 볼 때 거의 보이지 않을 수 있으니 미리보기로 확인하며 키우세요.
          </li>
          <li>
            <strong>불투명도는 용도별로</strong> — 감상용 사진은 20~40%로 은은하게, 서류 사본처럼 재사용을 막아야 하는 경우는 50% 이상으로 또렷하게 설정합니다.
          </li>
          <li>
            <strong>반복 배치의 간격</strong> — 타일 모드의 간격은 글자 크기와 문구 길이에 따라 자동으로 정해집니다.
            더 촘촘하게 덮고 싶다면 글자 크기를 줄이면 되고, 듬성듬성하게 하려면 키우면 됩니다.
          </li>
          <li>
            <strong>문구는 짧고 구체적으로</strong> — 이름만 넣기보다 &lsquo;OO 제출용 2026.01&rsquo;처럼 용도와 날짜를 함께 적으면 재사용이 더 어려워집니다.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 워터마크의 한계
        </h2>
        <p className="text-sm leading-relaxed">
          워터마크는 도용을 <strong>어렵게</strong> 만들 뿐, 완벽하게 막아 주지는 않습니다. 모서리에 있는 표시는 잘라내면 그만이고,
          단색 배경 위의 반투명 글자는 이미지 편집 프로그램이나 AI 지우개 기능으로 비교적 쉽게 지워질 수 있습니다.
          타일 반복 배치는 제거에 훨씬 손이 많이 가지만 역시 불가능하지는 않습니다. 따라서 정말 중요한 원본은 처음부터
          저해상도 이미지만 공유하고, 서류 사본은 꼭 필요한 곳에만 제출하는 습관을 함께 가져가는 것이 좋습니다.
          이 도구는 눈에 보이는 텍스트 워터마크만 지원하며, 로고 이미지 삽입이나 눈에 보이지 않는 디지털 워터마크 기능은 제공하지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔒 브라우저에서 처리하는 이유
        </h2>
        <p className="text-sm leading-relaxed">
          워터마크가 가장 필요한 이미지는 신분증, 계약서, 개인 사진처럼 민감한 파일인 경우가 많습니다. 이런 파일을 외부 서버에 올려
          워터마크를 넣는다면 정작 보호하려던 정보를 제3자에게 넘기는 셈이 됩니다. 이 도구는 선택한 이미지를 브라우저 안에서만 읽어
          Canvas에 그린 뒤 그 결과를 바로 파일로 저장하므로, 이미지가 인터넷으로 전송되지 않습니다. 결과 이미지는 원본과 같은 가로·세로
          픽셀 크기로 만들어지며, 페이지를 닫거나 &lsquo;이미지 제거&rsquo;를 누르면 불러온 이미지도 화면에서 사라집니다.
        </p>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '워터마크를 추가하면 원본 이미지가 훼손되나요?',
            answer: '아니요, 원본 파일은 그대로 유지됩니다. 워터마크가 합성된 새 이미지를 별도로 다운로드하는 방식이며, 브라우저에서만 처리되어 서버로 전송되지 않습니다.',
          },
          {
            question: 'PNG와 JPEG 중 어떤 형식을 선택해야 하나요?',
            answer: '투명 배경 이미지이거나 최고 화질이 필요하면 PNG를, 파일 크기를 줄이고 싶으면 JPEG를 선택하세요. JPEG로 저장 시 투명 영역은 흰색 배경으로 채워집니다.',
          },
          {
            question: '워터마크가 이미지 전체를 가리지 않게 하려면?',
            answer: '9그리드 중 원하는 모서리(예: 우하단)를 선택하고 불투명도를 30~50%로 낮추면 사진을 크게 가리지 않으면서도 표시가 잘 보입니다.',
          },
          {
            question: '여러 장의 사진에 한 번에 워터마크를 넣을 수 있나요?',
            answer: '현재는 한 번에 한 장씩 처리합니다. 다만 문구·크기·색상 등 설정값은 이미지를 바꿔도 유지되므로, 다음 사진을 올리고 바로 다운로드하면 같은 스타일로 빠르게 작업할 수 있습니다.',
          },
          {
            question: '워터마크를 마우스로 끌어서 원하는 곳에 놓을 수 있나요?',
            answer: '드래그 배치는 지원하지 않습니다. 상하좌우와 중앙을 조합한 9가지 위치와 타일 반복 중에서 선택하며, 회전 각도로 기울기를 조절할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
