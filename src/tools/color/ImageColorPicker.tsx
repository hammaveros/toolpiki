'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

interface PickedColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  position: { x: number; y: number };
}

export function ImageColorPicker() {
  const [image, setImage] = useState<string | null>(null);
  const [pickedColors, setPickedColors] = useState<PickedColor[]>([]);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setPickedColors([]);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageLoad = () => {
    if (!canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);
  };

  const getColorAtPosition = (e: React.MouseEvent<HTMLImageElement>): PickedColor | null => {
    if (!canvasRef.current || !imageRef.current) return null;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) return null;

    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];

    const hex = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();

    return {
      hex,
      rgb: { r, g, b },
      position: { x, y },
    };
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPosition(e);
    if (color) {
      setPickedColors((prev) => [color, ...prev.slice(0, 9)]);
    }
  };

  const handleImageHover = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPosition(e);
    setHoveredColor(color?.hex || null);
  };

  const clearColors = () => {
    setPickedColors([]);
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="이미지 업로드"
        description="이미지를 클릭하여 색상을 추출하세요"
      />

      {image && (
        <>
          <Card variant="bordered" className="p-4">
            <div className="relative inline-block">
              <img
                ref={imageRef}
                src={image}
                alt="Color picker"
                className="max-w-full h-auto rounded cursor-crosshair"
                style={{ maxHeight: '400px' }}
                onClick={handleImageClick}
                onMouseMove={handleImageHover}
                onMouseLeave={() => setHoveredColor(null)}
                onLoad={handleImageLoad}
              />
              {hoveredColor && (
                <div className="absolute top-2 right-2 flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-2 rounded shadow">
                  <div
                    className="w-6 h-6 rounded border border-gray-300"
                    style={{ backgroundColor: hoveredColor }}
                  />
                  <span className="font-mono text-sm">{hoveredColor}</span>
                </div>
              )}
            </div>
          </Card>

          <canvas ref={canvasRef} className="hidden" />

          {pickedColors.length > 0 && (
            <>
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  추출된 색상 ({pickedColors.length})
                </h3>
                <Button variant="secondary" size="sm" onClick={clearColors}>
                  초기화
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {pickedColors.map((color, index) => (
                  <Card key={index} variant="bordered" className="p-3">
                    <div
                      className="w-full h-16 rounded mb-2"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-mono text-sm font-medium">{color.hex}</p>
                        <p className="text-xs text-gray-500">
                          rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
                        </p>
                      </div>
                      <CopyButton text={color.hex} size="sm" />
                    </div>
                  </Card>
                ))}
              </div>

              <Card variant="bordered" className="p-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  추출된 팔레트
                </h3>
                <div className="flex rounded overflow-hidden h-12">
                  {pickedColors.map((color, index) => (
                    <div
                      key={index}
                      className="flex-1"
                      style={{ backgroundColor: color.hex }}
                      title={color.hex}
                    />
                  ))}
                </div>
                <div className="mt-2">
                  <CopyButton
                    text={pickedColors.map((c) => c.hex).join(', ')}
                    label="팔레트 복사"
                  />
                </div>
              </Card>
            </>
          )}
        </>
      )}

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p>이미지 위에서 클릭하면 해당 위치의 색상이 추출됩니다.</p>
        <p>최대 10개의 색상을 저장할 수 있습니다.</p>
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
          🖼️ 이미지 색상 추출이란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">이미지 색상 추출 도구는 업로드한 이미지에서 정확한 <strong>색상 코드</strong>를 뽑아내는 도구입니다.</strong>{' '}
          마우스를 올리면 <strong>실시간</strong>으로 색상을 미리 보고, 클릭하면 해당 색상이 저장됩니다.
          <strong>최대 10개</strong>의 색상을 저장하여 팔레트로 활용할 수 있으며, <strong>HEX</strong>와 <strong>RGB</strong> 코드를 제공합니다.
          디자인 레퍼런스 분석, 브랜드 컬러 추출, 사진 색감 연구 등에 유용합니다.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 디자인 팁</p>
          <p className="text-purple-800 dark:text-purple-300">
            이미지를 <strong>5등분</strong>해서 각 영역에서 가장 넓은 면적의 색을 한 번씩 뽑으면 자연스러운 <strong>5색 팔레트</strong>가 만들어집니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 색상 추출 활용 분야
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">분야</th>
                <th className="text-left py-2 px-2">활용 방법</th>
                <th className="text-left py-2 px-2">예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">웹 디자인</td><td>참고 이미지에서 색상 추출</td><td>영감받은 사이트의 색상 분석</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">브랜딩</td><td>로고/제품 이미지에서 컬러 추출</td><td>브랜드 가이드라인 문서화</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">사진 편집</td><td>원본 사진의 색조 분석</td><td>색보정 참고값 확보</td></tr>
              <tr><td className="py-2 px-2 font-medium">일러스트</td><td>참고 작품의 팔레트 추출</td><td>색감 연구 및 학습</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 색상 추출 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>대표색 선택</strong>: 이미지를 5등분해서 각 영역에서 가장 넓은 면적의 색을 한 번씩 뽑으면, 자연스러운 5색 팔레트가 만들어집니다.</li>
          <li><strong>그림자/하이라이트 짝짓기</strong>: 같은 물체의 빛 받는 면(밝은 톤)과 그늘진 면(어두운 톤)을 함께 뽑으면 UI 버튼의 기본/액티브 상태로 그대로 매핑할 수 있습니다.</li>
          <li><strong>고해상도 이미지</strong>: 가로 1200px 이상의 이미지가 좋습니다. 썸네일급 이미지는 안티앨리어싱으로 인해 경계선 픽셀이 의도와 다른 색으로 나옵니다.</li>
          <li><strong>JPEG 압축 주의</strong>: JPEG는 8x8 블록 단위로 색이 평균화되어 단색 영역이라도 가장자리에서 색이 살짝 흔들립니다. 정확도가 중요하면 PNG나 무손실 WebP 권장.</li>
          <li><strong>중앙 픽셀만 보지 말기</strong>: 사진 인물의 피부톤을 뽑을 때 정확히 한 픽셀만 보면 노이즈에 영향을 받습니다. 같은 영역을 3~4번 다른 위치에서 뽑고 평균을 내세요.</li>
          <li><strong>웹/인쇄 색공간</strong>: 이 도구는 sRGB 기준입니다. 인쇄용 CMYK는 별도 변환이 필요하며, 채도 높은 형광색은 그대로 인쇄되지 않을 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖌️ 어떤 작업에 자주 쓰는지
        </h2>
        <p className="text-sm leading-relaxed">
          <strong>무드보드</strong>를 만들 때 가장 유용합니다. Pinterest에서 마음에 드는 인테리어 사진을 다운로드한 뒤
          가구, 벽, 소품, 조명 영역에서 한 색씩 뽑으면 거실에 어울리는 <strong>5색 팔레트</strong>가 완성되고,
          그대로 <strong>Figma 컬러 변수</strong>로 옮겨 디자인을 시작할 수 있습니다.
          <strong>영화 포스터</strong> 분석에도 활용도가 높은데, 웨스 앤더슨 영화의 핑크-시안 조합이나 누아르 영화의 시안-앰버 같은 유명한 색조 패턴을
          직접 뽑아보면서 색채 설계의 이론을 체감할 수 있습니다.
          개인 브랜딩에서는 자신이 좋아하는 사진 3장에서 공통적으로 등장하는 색조를 찾으면
          자연스러운 <strong>퍼스널 컬러 키트</strong>가 만들어집니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법 (단계별)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>이미지 업로드</strong>: 업로드 영역을 눌러 PNG, JPG, WebP 등 브라우저가 열 수 있는 이미지 파일을 선택합니다. 새 이미지를 올리면 이전에 뽑아둔 색상 목록은 초기화됩니다.</li>
          <li><strong>마우스로 미리보기</strong>: 커서가 십자선 모양으로 바뀌고, 이미지 위를 움직이면 오른쪽 위에 현재 위치의 색상 견본과 HEX 코드가 실시간으로 표시됩니다.</li>
          <li><strong>클릭해서 저장</strong>: 원하는 지점을 클릭하면 해당 픽셀의 색이 &apos;추출된 색상&apos; 목록 맨 앞에 추가됩니다. 카드마다 HEX와 rgb(r, g, b) 값이 함께 나옵니다.</li>
          <li><strong>개별 복사</strong>: 각 색상 카드의 복사 버튼을 누르면 HEX 코드가 클립보드에 복사됩니다.</li>
          <li><strong>팔레트 복사</strong>: 아래 &apos;추출된 팔레트&apos; 영역에서 뽑은 색들을 띠 형태로 비교하고, &apos;팔레트 복사&apos; 버튼으로 전체 HEX 코드를 쉼표로 구분된 한 줄 텍스트로 복사할 수 있습니다.</li>
          <li><strong>다시 시작</strong>: &apos;초기화&apos; 버튼을 누르면 저장한 색상이 모두 지워지고 같은 이미지에서 새로 뽑을 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 색상은 어떻게 읽어오나요? (원리)
        </h2>
        <p className="text-sm leading-relaxed">
          이미지가 로드되면 화면에 보이지 않는 캔버스(canvas)에 <strong>원본 해상도 그대로</strong> 한 번 그려집니다.
          화면에 표시되는 이미지는 최대 높이 400px 등으로 축소될 수 있지만, 클릭한 위치를 원본 크기 비율로 환산해
          원본 이미지의 실제 픽셀 좌표를 계산합니다. 그 뒤 해당 좌표의 픽셀 1개에서 빨강(R)·초록(G)·파랑(B) 값을 0~255 범위로 읽어오고,
          각 값을 16진수 두 자리로 바꿔 이어 붙이면 HEX 코드가 됩니다. 예를 들어 R=255, G=87, B=51이면 FF, 57, 33이 되어 <strong>#FF5733</strong>이 됩니다.
        </p>
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">표기</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">예시</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">주로 쓰는 곳</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX</td><td className="py-2 px-2 font-mono">#FF5733</td><td className="py-2 px-2">CSS, Figma, 디자인 가이드 문서</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="py-2 px-2 font-mono">rgb(255, 87, 51)</td><td className="py-2 px-2">CSS, 그래픽 툴의 채널별 입력, 코드에서 색 계산</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL/CMYK 등</td><td className="py-2 px-2">이 도구에서는 미제공</td><td className="py-2 px-2">필요하면 HEX를 복사해 별도 색상 변환 도구에서 변환</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>투명도는 반영되지 않음</strong>: 알파(투명도) 값은 버리고 RGB만 가져옵니다. 투명 배경 PNG의 완전히 투명한 부분을 클릭하면 보통 #000000(검정)으로 나오니, 실제 색이 있는 영역을 클릭하세요.</li>
          <li><strong>단일 픽셀 기준</strong>: 자동 대표색 분석이나 영역 평균 기능은 없습니다. 노이즈가 많은 사진은 한두 칸만 옆을 찍어도 값이 달라질 수 있습니다.</li>
          <li><strong>새로고침하면 사라짐</strong>: 뽑은 색상은 브라우저 메모리에만 있어 새로고침하거나 다른 이미지를 올리면 사라집니다.</li>
          <li><strong>미리보기는 마우스 전용</strong>: 실시간 미리보기는 마우스 이동에 반응하므로, 터치 기기에서는 미리보기 없이 탭한 위치의 색이 바로 저장되는 방식으로 동작합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '추출한 색상이 원본과 다르게 보여요',
            answer: '모니터의 색상 프로필(sRGB/P3/Adobe RGB), 이미지 압축, 색공간 차이로 인해 발생할 수 있습니다. 캘리브레이션된 모니터와 무손실 이미지(PNG, 무압축 WebP)를 사용하면 더 정확한 결과를 얻을 수 있습니다.',
          },
          {
            question: '이미지가 서버로 업로드되나요?',
            answer: '아니요, 모든 처리는 브라우저에서 로컬로 이루어집니다. 이미지는 서버로 전송되지 않으며, 페이지를 닫으면 데이터가 삭제됩니다. 저작권 있는 레퍼런스도 안심하고 분석할 수 있습니다.',
          },
          {
            question: '최대 10개 이상 추출할 수 있나요?',
            answer: '새로운 색상을 추출하면 가장 오래된 색상이 자동으로 삭제됩니다. 필요한 색상은 복사 버튼으로 미리 메모장이나 디자인 툴에 저장해두는 워크플로우를 권장합니다.',
          },
          {
            question: '한 픽셀의 평균색이 아니라 영역 평균을 뽑을 수 있나요?',
            answer: '현재는 클릭한 정확한 픽셀의 색을 가져옵니다. 영역 평균이 필요하면 같은 부근을 여러 번 클릭한 뒤 결과들의 RGB 평균을 직접 내거나, 사전에 이미지를 약간 블러 처리한 뒤 뽑는 방법이 효과적입니다.',
          },
          {
            question: '추출한 색을 CSS나 Figma에 바로 쓸 수 있나요?',
            answer: '네. 복사되는 값은 #RRGGBB 형식의 HEX 코드라서 CSS의 color, background-color 속성이나 Figma 색상 입력란에 그대로 붙여넣으면 됩니다. 팔레트 복사 결과는 쉼표로 구분된 목록이라 디자인 문서나 메모에 정리하기 좋습니다.',
          },
        ]}
      />
    </div>
  );
}
