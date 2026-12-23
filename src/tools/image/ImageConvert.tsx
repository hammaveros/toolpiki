'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

type ImageFormat = 'png' | 'jpeg' | 'webp';

interface ConvertedImage {
  id: string;
  originalFile: File;
  originalPreview: string;
  converted: string | null;
  convertedSize: number;
  convertedFormat: ImageFormat | null;
}

const FORMAT_INFO: Record<ImageFormat, { mime: string; ext: string; label: string }> = {
  png: { mime: 'image/png', ext: 'png', label: 'PNG (무손실)' },
  jpeg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPEG (손실)' },
  webp: { mime: 'image/webp', ext: 'webp', label: 'WebP (차세대)' },
};

export function ImageConvert() {
  const [images, setImages] = useState<ConvertedImage[]>([]);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>('png');
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState<string>('transparent');
  const [isConverting, setIsConverting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Bumped whenever settings change so in-flight conversions are discarded
  const settingsVersionRef = useRef(0);

  const resetResults = useCallback(() => {
    settingsVersionRef.current += 1;
    setImages((prev) =>
      prev.some((img) => img.converted)
        ? prev.map((img) => ({ ...img, converted: null, convertedSize: 0, convertedFormat: null }))
        : prev
    );
  }, []);

  const changeFormat = (format: ImageFormat) => {
    if (format === targetFormat) return;
    setTargetFormat(format);
    resetResults();
  };

  const changeQuality = (value: number) => {
    setQuality(value);
    resetResults();
  };

  const changeBgColor = (color: string) => {
    if (color === bgColor) return;
    setBgColor(color);
    resetResults();
  };

  const handleImagesUpload = useCallback((files: File[]) => {
    const newImages: ConvertedImage[] = [];
    let loaded = 0;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        newImages.push({
          id: `${Date.now()}-${Math.random()}`,
          originalFile: file,
          originalPreview: e.target?.result as string,
          converted: null,
          convertedSize: 0,
          convertedFormat: null,
        });
        loaded++;
        if (loaded === files.length) {
          setImages((prev) => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const convertSingle = (
    imageData: ConvertedImage,
    format: ImageFormat,
    qualityPct: number,
    background: string
  ): Promise<ConvertedImage> => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(imageData);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(imageData);
        return;
      }

      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        // 투명 영역 배경 채우기 (JPEG는 투명 미지원 → 흰색으로 채움)
        const supportsAlpha = format !== 'jpeg';
        const fillColor =
          background === 'transparent' ? (supportsAlpha ? null : '#ffffff') : background;
        if (fillColor) {
          ctx.fillStyle = fillColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

        const formatInfo = FORMAT_INFO[format];
        const qualityValue = format === 'png' ? 1 : qualityPct / 100;
        const converted = canvas.toDataURL(formatInfo.mime, qualityValue);

        const base64Length = converted.split(',')[1].length;
        const convertedSize = Math.round((base64Length * 3) / 4);

        resolve({
          ...imageData,
          converted,
          convertedSize,
          convertedFormat: format,
        });
      };
      img.src = imageData.originalPreview;
    });
  };

  const handleConvertAll = async () => {
    if (images.length === 0) return;

    setIsConverting(true);

    const version = settingsVersionRef.current;
    const format = targetFormat;
    const results = new Map<string, ConvertedImage>();
    for (const image of images) {
      const converted = await convertSingle(image, format, quality, bgColor);
      results.set(image.id, converted);
    }

    // Settings changed mid-conversion: drop stale results
    if (version === settingsVersionRef.current) {
      setImages((prev) => prev.map((img) => results.get(img.id) ?? img));
    }
    setIsConverting(false);
  };

  const handleDownloadAll = async () => {
    const convertedImages = images.filter((img) => img.converted && img.convertedFormat);
    if (convertedImages.length === 0) return;

    // 단일 파일이면 그냥 다운로드
    if (convertedImages.length === 1) {
      const img = convertedImages[0];
      const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
      const link = document.createElement('a');
      link.download = `${originalName}.${FORMAT_INFO[img.convertedFormat!].ext}`;
      link.href = img.converted!;
      link.click();
      return;
    }

    // 여러 파일이면 ZIP으로 다운로드
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();

    convertedImages.forEach((img) => {
      const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
      const base64Data = img.converted!.split(',')[1];
      zip.file(`${originalName}.${FORMAT_INFO[img.convertedFormat!].ext}`, base64Data, { base64: true });
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.download = `converted_images.zip`;
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSingle = (img: ConvertedImage) => {
    if (!img.converted || !img.convertedFormat) return;
    const formatInfo = FORMAT_INFO[img.convertedFormat];
    const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
    const link = document.createElement('a');
    link.download = `${originalName}.${formatInfo.ext}`;
    link.href = img.converted;
    link.click();
  };

  const handleRemove = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleClear = () => {
    setImages([]);
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getOriginalFormat = (file: File): string => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const formatMap: Record<string, string> = {
      jpg: 'JPEG', jpeg: 'JPEG', png: 'PNG', gif: 'GIF', webp: 'WebP', bmp: 'BMP',
    };
    return formatMap[ext] || ext.toUpperCase();
  };

  const allConverted = images.length > 0 && images.every((img) => img.converted);
  const resultFormat = images.find((img) => img.convertedFormat)?.convertedFormat ?? targetFormat;

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        multiple
        onUpload={handleImagesUpload}
        label="이미지 업로드 (여러 개 선택 가능)"
        description="JPG, PNG, GIF, WebP, BMP 파일 지원"
      />

      {images.length > 0 && (
        <>
          {/* 설정 */}
          <Card variant="bordered" className="p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium">
                {images.length}개 이미지 선택됨
              </p>
              <Button variant="ghost" size="sm" onClick={handleClear}>
                전체 삭제
              </Button>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                변환 형식
              </label>
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(FORMAT_INFO) as ImageFormat[]).map((format) => (
                  <Button
                    key={format}
                    variant={targetFormat === format ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => changeFormat(format)}
                  >
                    {FORMAT_INFO[format].label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                배경색 (투명 영역 채우기)
              </label>
              <div className="flex gap-2 flex-wrap items-center">
                <Button
                  variant={bgColor === 'transparent' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('transparent')}
                >
                  투명 유지
                </Button>
                <Button
                  variant={bgColor === '#ffffff' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('#ffffff')}
                >
                  흰색
                </Button>
                <Button
                  variant={bgColor === '#000000' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('#000000')}
                >
                  검정
                </Button>
                <label
                  className={`inline-flex items-center gap-1.5 h-8 px-2 rounded-md border cursor-pointer text-sm font-medium transition-colors ${
                    bgColor !== 'transparent' && bgColor !== '#ffffff' && bgColor !== '#000000'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <input
                    type="color"
                    value={bgColor === 'transparent' ? '#ffffff' : bgColor}
                    onChange={(e) => changeBgColor(e.target.value)}
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  직접 선택
                </label>
              </div>
              {targetFormat === 'jpeg' && bgColor === 'transparent' && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                  JPEG는 투명을 지원하지 않아 흰색 배경으로 채워집니다.
                </p>
              )}
            </div>

            {targetFormat !== 'png' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  품질: {quality}%
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => changeQuality(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}
          </Card>

          {/* 버튼 */}
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleConvertAll} disabled={isConverting}>
              {isConverting ? '변환 중...' : `전체 변환 (${images.length}개)`}
            </Button>
            {allConverted && (
              <Button variant="secondary" onClick={handleDownloadAll}>
                전체 다운로드 (.{FORMAT_INFO[resultFormat].ext})
              </Button>
            )}
          </div>

          {/* 이미지 목록 */}
          <div className="space-y-3">
            {images.map((img) => (
              <Card key={img.id} variant="bordered" className="p-3">
                <div className="flex items-center gap-4">
                  {/* 썸네일 */}
                  <img
                    src={img.originalPreview}
                    alt={img.originalFile.name}
                    className="w-16 h-16 object-cover rounded"
                  />

                  {/* 정보 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{img.originalFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {getOriginalFormat(img.originalFile)} • {formatSize(img.originalFile.size)}
                      {img.converted && img.convertedFormat && (
                        <span className="text-green-600 dark:text-green-400">
                          {' → '}{FORMAT_INFO[img.convertedFormat].ext.toUpperCase()} • {formatSize(img.convertedSize)}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* 액션 */}
                  <div className="flex gap-2">
                    {img.converted && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDownloadSingle(img)}
                      >
                        다운로드
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(img.id)}
                    >
                      삭제
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <canvas ref={canvasRef} className="hidden" />

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          형식별 특징
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li><strong>PNG:</strong> 무손실 압축, 투명 배경 지원, 파일 크기 큼</li>
          <li><strong>JPEG:</strong> 손실 압축, 사진에 적합, 투명 배경 미지원</li>
          <li><strong>WebP:</strong> PNG/JPEG보다 작은 크기, 최신 브라우저 지원</li>
        </ul>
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
          🔄 이미지 포맷 변환기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">JPG, PNG, WebP 등 이미지 형식을 상호 변환하는 온라인 도구.</strong>{' '}
          웹 최적화엔 <strong>WebP</strong>, 투명 배경엔 <strong>PNG</strong>, 용량 감소엔 <strong>JPEG</strong>로 변환합니다.
          여러 파일을 한 번에 골라 일괄 변환 후 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">ZIP</code>으로 받을 수 있고,
          모든 처리는 브라우저에서 이뤄져 서버 전송이 없습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>이미지 올리기</strong> — 업로드 영역에 파일을 끌어다 놓거나 클릭해서 고릅니다. 여러 장을 한 번에 선택해도 되고, 나중에 더 추가할 수도 있습니다.</li>
          <li><strong>변환 형식 고르기</strong> — PNG, JPEG, WebP 중 하나를 선택합니다. 선택한 형식이 목록의 모든 이미지에 똑같이 적용됩니다.</li>
          <li><strong>배경색 정하기</strong> — 투명 영역이 있는 이미지라면 투명 유지, 흰색, 검정, 직접 선택 중에서 채울 색을 고릅니다. JPEG는 투명 유지를 골라도 흰색으로 채워집니다.</li>
          <li><strong>품질 조절</strong> — JPEG·WebP를 골랐을 때만 품질 슬라이더(10~100%)가 나타납니다. 숫자가 낮을수록 용량이 작아지고 압축 흔적은 늘어납니다.</li>
          <li><strong>전체 변환 후 다운로드</strong> — 변환이 끝나면 각 항목에 원본 용량과 변환 후 용량이 함께 표시됩니다. 한 장씩 받거나, 여러 장이면 전체 다운로드로 ZIP 파일 하나에 묶어 받습니다. 파일명은 원래 이름을 유지하고 확장자만 바뀝니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 변환은 어떻게 이뤄지나요?
        </h2>
        <p className="text-sm leading-relaxed">
          이 도구는 브라우저에 내장된 캔버스(Canvas) 기능을 사용합니다. 올린 이미지를 원본과 같은 가로·세로 픽셀 크기의 캔버스에 그린 뒤,
          선택한 형식으로 다시 인코딩해 저장하는 방식입니다. 그래서 해상도는 바뀌지 않고, 저장 방식(압축 알고리즘)만 달라집니다.
          입력은 브라우저가 열 수 있는 이미지라면 대부분 가능하지만, 결과물은 PNG·JPEG·WebP 세 가지로 저장됩니다.
          실제 인코딩은 사용 중인 브라우저가 담당하기 때문에, 같은 품질 값이라도 브라우저에 따라 결과 용량이 조금씩 다를 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 이럴 때 유용해요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>블로그·쇼핑몰 이미지 경량화</strong> — 용량이 큰 PNG 사진을 JPEG나 WebP로 바꿔 페이지 로딩 부담을 줄일 때.</li>
          <li><strong>업로드 형식 제한 대응</strong> — 사이트나 앱이 JPG만 받는 경우처럼 특정 형식이 요구될 때.</li>
          <li><strong>WebP 이미지를 편집하기</strong> — 웹에서 받은 WebP 파일이 편집 프로그램에서 열리지 않을 때 PNG나 JPEG로 바꿔 사용.</li>
          <li><strong>투명 배경 정리</strong> — 투명 PNG 로고를 흰색이나 브랜드 색 배경으로 채워 문서·슬라이드에 넣을 때.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 이미지 형식 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">형식</th>
                <th className="text-left py-2 px-2">압축 방식</th>
                <th className="text-left py-2 px-2">투명 배경</th>
                <th className="text-left py-2 px-2">추천 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>무손실</td><td>지원</td><td>로고, 아이콘, 스크린샷</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG</td><td>손실</td><td>미지원</td><td>사진, 복잡한 이미지</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP</td><td>손실/무손실</td><td>지원</td><td>웹 최적화 (모든 용도)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 같은 사진, 포맷별 용량 차이
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          1920×1080 풍경 사진 한 장을 각 포맷으로 저장했을 때의 대략적인 용량입니다.
          포맷을 바꾸는 것만으로 웹 페이지 로딩 시간이 눈에 띄게 달라지는 이유가 여기 있습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">포맷</th>
                <th className="text-left py-2 px-2">예상 용량</th>
                <th className="text-left py-2 px-2">PNG 대비</th>
                <th className="text-left py-2 px-2">비고</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>약 2.5 MB</td><td>100%</td><td>사진에는 비효율적</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG 90</td><td>약 600 KB</td><td>약 24%</td><td>육안상 차이 거의 없음</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG 80</td><td>약 350 KB</td><td>약 14%</td><td>웹 표준 품질</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP 80</td><td>약 250 KB</td><td>약 10%</td><td>같은 품질에서 가장 작음</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          반대로 <strong>로고·아이콘·스크린샷처럼 색 수가 적고 경계가 뚜렷한 이미지</strong>는 PNG가 더 작습니다.
          JPEG로 저장하면 글자 주변에 지저분한 얼룩(링잉 아티팩트)이 생기니 피하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 변환할 때 주의할 점
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>손실 → 손실 재변환은 화질이 누적으로 손해</strong> — JPEG를 WebP로 바꿔도 이미 날아간 디테일은 돌아오지 않습니다. 가능하면 원본에서 변환하세요.</li>
          <li><strong>PNG → JPEG 시 투명 영역이 채워짐</strong> — 투명 배경이 흰색이나 검은색으로 바뀝니다. 투명이 필요하면 PNG 또는 WebP로.</li>
          <li><strong>애니메이션 GIF는 첫 프레임만 변환</strong> — 움직임을 유지하려면 애니메이션을 지원하는 포맷이 필요합니다.</li>
          <li><strong>인쇄용은 무손실 유지</strong> — 인쇄물은 확대 배율이 커서 압축 흔적이 드러납니다. PNG나 원본 포맷을 쓰세요.</li>
          <li><strong>EXIF는 유지되지 않음</strong> — 변환 과정에서 촬영 정보·위치 정보가 제거됩니다. 원본 정보가 필요하면 따로 보관하세요.</li>
          <li><strong>크기 조절은 하지 않음</strong> — 해상도는 원본 그대로입니다. 픽셀 크기를 줄여야 한다면 리사이즈 도구를 먼저 거치세요.</li>
          <li><strong>아주 큰 이미지는 느릴 수 있음</strong> — 처리가 기기 메모리 안에서 이뤄지므로, 고해상도 이미지를 한꺼번에 많이 넣으면 변환이 오래 걸리거나 브라우저가 버벅일 수 있습니다. 나눠서 변환하는 편이 안정적입니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 이미지 포맷 선택 가이드
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>웹 성능 최적화</strong> — <strong>WebP</strong>는 JPEG/PNG 대비 <strong>25~35% 작은 용량</strong></li>
          <li><strong>투명 배경 필요</strong> — <strong>PNG</strong> 또는 <strong>WebP</strong> 선택 (JPEG는 미지원)</li>
          <li><strong>최고 품질</strong> — PNG(무손실) 또는 JPEG <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">100%</code></li>
          <li><strong>파일 크기 중요</strong> — JPEG <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">70~80%</code> 또는 WebP 권장</li>
          <li><strong>호환성 우선</strong> — 구형 브라우저는 <strong>JPEG/PNG</strong></li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 빠른 선택 팁</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            고민되면 <strong>WebP</strong>. 같은 화질에서 가장 작고 투명 배경/애니메이션까지 지원합니다.
          </p>
        </div>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '형식이나 품질을 바꾸면 다시 변환해야 하나요?',
            answer: '네, 변환 형식·품질·배경색을 바꾼 뒤에는 전체 변환 버튼을 다시 눌러야 새 설정이 결과에 반영됩니다.',
          },
          {
            question: 'JPEG 품질 설정은 어떻게 하나요?',
            answer: 'JPEG나 WebP 선택 시 품질 슬라이더가 나타납니다. 80~90%가 품질과 파일 크기의 균형점으로 권장됩니다.',
          },
          {
            question: 'PNG는 왜 품질 설정이 없나요?',
            answer: 'PNG는 무손실 압축 방식이라 품질 손실이 없습니다. 따라서 품질 설정 없이 항상 원본 품질을 유지합니다.',
          },
          {
            question: 'WebP는 모든 브라우저에서 보이나요?',
            answer: '크롬, 사파리, 엣지, 파이어폭스 등 현재 주요 브라우저에서 모두 지원합니다. 아주 오래된 브라우저까지 고려해야 한다면 JPEG나 PNG를 함께 제공하는 방식이 안전합니다.',
          },
          {
            question: '변환하면 원본보다 용량이 커질 수도 있나요?',
            answer: '있습니다. 사진을 PNG로 변환하면 무손실 저장이라 원본 JPEG보다 몇 배 커질 수 있습니다. 사진은 JPEG나 WebP, 로고·아이콘은 PNG가 적합합니다.',
          },
        ]}
      />
    </div>
  );
}
