'use client';

import { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'jpeg' | 'png' | 'webp';

interface ImageItem {
  id: string;
  originalFile: File;
  originalPreview: string;
  compressedBlob: Blob | null;
  compressedPreview: string | null;
  status: 'pending' | 'compressing' | 'done' | 'error';
}

export function ImageCompress() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('jpeg');
  const [maxSize, setMaxSize] = useState('4096');
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFilesUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const newItem: ImageItem = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          originalFile: file,
          originalPreview: ev.target?.result as string,
          compressedBlob: null,
          compressedPreview: null,
          status: 'pending',
        };
        setImages((prev) => [...prev, newItem]);
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    e.target.value = '';
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const clearAll = () => {
    setImages([]);
  };

  const getMimeType = (format: OutputFormat): string => {
    switch (format) {
      case 'jpeg': return 'image/jpeg';
      case 'png': return 'image/png';
      case 'webp': return 'image/webp';
    }
  };

  const getExtension = (format: OutputFormat): string => {
    switch (format) {
      case 'jpeg': return 'jpg';
      case 'png': return 'png';
      case 'webp': return 'webp';
    }
  };

  const compressAll = async () => {
    if (images.length === 0) return;

    setIsCompressing(true);
    const maxDimension = parseInt(maxSize);

    for (const img of images) {
      if (img.status === 'done') continue;

      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, status: 'compressing' } : i))
      );

      try {
        const options = {
          maxSizeMB: 10,
          maxWidthOrHeight: maxDimension,
          useWebWorker: true,
          initialQuality: quality / 100,
          fileType: getMimeType(outputFormat) as 'image/jpeg' | 'image/png' | 'image/webp',
        };

        const compressedBlob = await imageCompression(img.originalFile, options);

        const reader = new FileReader();
        reader.onload = (ev) => {
          setImages((prev) =>
            prev.map((i) =>
              i.id === img.id
                ? {
                    ...i,
                    compressedBlob,
                    compressedPreview: ev.target?.result as string,
                    status: 'done',
                  }
                : i
            )
          );
        };
        reader.readAsDataURL(compressedBlob);
      } catch (error) {
        console.error('압축 실패:', error);
        setImages((prev) =>
          prev.map((i) => (i.id === img.id ? { ...i, status: 'error' } : i))
        );
      }
    }

    setIsCompressing(false);
  };

  const downloadOne = (img: ImageItem) => {
    if (!img.compressedBlob) return;

    const url = URL.createObjectURL(img.compressedBlob);
    const link = document.createElement('a');
    const baseName = img.originalFile.name.replace(/\.[^/.]+$/, '');
    link.download = `${baseName}_compressed.${getExtension(outputFormat)}`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = async () => {
    const completed = images.filter((img) => img.status === 'done' && img.compressedBlob);
    if (completed.length === 0) return;

    if (completed.length === 1) {
      downloadOne(completed[0]);
      return;
    }

    // 여러 파일 개별 다운로드 (ZIP 없이)
    completed.forEach((img, index) => {
      setTimeout(() => downloadOne(img), index * 200);
    });
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const totalOriginal = images.reduce((sum, img) => sum + img.originalFile.size, 0);
  const totalCompressed = images.reduce(
    (sum, img) => sum + (img.compressedBlob?.size || 0),
    0
  );
  const completedCount = images.filter((img) => img.status === 'done').length;

  return (
    <div className="space-y-4">
      {/* 업로드 영역 */}
      <Card variant="bordered" className="p-6">
        <label className="block cursor-pointer">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
            <div className="text-4xl mb-2">📁</div>
            <p className="text-gray-600 dark:text-gray-400 mb-1">
              클릭하거나 파일을 드래그하세요
            </p>
            <p className="text-sm text-gray-500">
              JPG, PNG, WebP, GIF 지원 • 여러 파일 선택 가능
            </p>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesUpload}
            className="hidden"
          />
        </label>
      </Card>

      {images.length > 0 && (
        <>
          {/* 설정 */}
          <Card variant="bordered" className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 품질 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  압축 품질: {quality}%
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex gap-1 mt-2">
                  {[20, 40, 60, 80, 100].map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuality(q)}
                      className={`flex-1 py-1 text-xs rounded ${
                        quality === q
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {q}%
                    </button>
                  ))}
                </div>
              </div>

              {/* 출력 형식 */}
              <Select
                label="출력 형식"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                options={[
                  { value: 'jpeg', label: 'JPEG (사진 권장)' },
                  { value: 'png', label: 'PNG (투명 배경)' },
                  { value: 'webp', label: 'WebP (웹 최적화)' },
                ]}
              />

              {/* 최대 해상도 */}
              <Select
                label="최대 해상도"
                value={maxSize}
                onChange={(e) => setMaxSize(e.target.value)}
                options={[
                  { value: '800', label: '800px (SNS용)' },
                  { value: '1200', label: '1200px (웹용)' },
                  { value: '1920', label: '1920px (Full HD)' },
                  { value: '2560', label: '2560px (QHD)' },
                  { value: '4096', label: '4096px (원본 유지)' },
                ]}
              />
            </div>
          </Card>

          {/* 액션 버튼 */}
          <div className="flex gap-2 flex-wrap">
            <Button onClick={compressAll} disabled={isCompressing}>
              {isCompressing ? '압축 중...' : `전체 압축 (${images.length}개)`}
            </Button>
            {completedCount > 0 && (
              <Button variant="secondary" onClick={downloadAll}>
                {completedCount === 1 ? '다운로드' : `전체 다운로드 (${completedCount}개)`}
              </Button>
            )}
            <Button variant="ghost" onClick={clearAll}>
              전체 삭제
            </Button>
          </div>

          {/* 통계 */}
          {completedCount > 0 && (
            <Card variant="bordered" className="p-4">
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">이미지</p>
                  <p className="font-mono font-medium">{completedCount}개</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">원본 총합</p>
                  <p className="font-mono font-medium">{formatSize(totalOriginal)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">압축 후</p>
                  <p className="font-mono font-medium">{formatSize(totalCompressed)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">절약</p>
                  <p className="font-mono font-medium text-green-600 dark:text-green-400">
                    {totalOriginal > 0
                      ? `${Math.round((1 - totalCompressed / totalOriginal) * 100)}%`
                      : '-'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* 이미지 리스트 */}
          <div className="space-y-3">
            {images.map((img) => (
              <Card key={img.id} variant="bordered" className="p-4">
                <div className="flex gap-4">
                  {/* 원본 썸네일 */}
                  <div className="w-20 h-20 flex-shrink-0">
                    <img
                      src={img.originalPreview}
                      alt="원본"
                      className="w-full h-full object-cover rounded"
                    />
                  </div>

                  {/* 정보 */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm">
                      {img.originalFile.name}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <span>원본: {formatSize(img.originalFile.size)}</span>
                      {img.compressedBlob && (
                        <>
                          <span>→</span>
                          <span className="text-green-600 dark:text-green-400">
                            {formatSize(img.compressedBlob.size)}
                          </span>
                          <span className="text-green-600 dark:text-green-400">
                            (-{Math.round((1 - img.compressedBlob.size / img.originalFile.size) * 100)}%)
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-2">
                      {img.status === 'pending' && (
                        <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                          대기 중
                        </span>
                      )}
                      {img.status === 'compressing' && (
                        <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded">
                          압축 중...
                        </span>
                      )}
                      {img.status === 'done' && (
                        <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded">
                          완료
                        </span>
                      )}
                      {img.status === 'error' && (
                        <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 rounded">
                          실패
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 액션 */}
                  <div className="flex gap-2 items-start">
                    {img.status === 'done' && (
                      <Button size="sm" variant="secondary" onClick={() => downloadOne(img)}>
                        다운로드
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => removeImage(img.id)}>
                      삭제
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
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
          📦 이미지 압축기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">파일 크기를 줄이면서 화질 저하를 최소화하는 기술.</strong>{' '}
          <strong>손실 압축(JPEG)</strong>과 <strong>무손실 압축(PNG)</strong>이 있고, <strong>WebP</strong>는 두 방식을 모두 지원합니다.
          웹사이트 로딩 속도 개선, 클라우드 저장 공간 절약, 이메일/메신저 용량 제한 대응에 필수이며, <strong>배치 압축</strong>도 지원합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>이미지 선택</strong> — 업로드 영역을 눌러 파일을 고릅니다. 여러 장을 한 번에 선택할 수 있고, 나중에 더 추가해도 목록에 이어서 붙습니다.</li>
          <li><strong>압축 품질 조절</strong> — 슬라이더로 10~100% 사이를 정하거나 20/40/60/80/100% 버튼으로 바로 지정합니다. 기본값은 80%입니다.</li>
          <li><strong>출력 형식 선택</strong> — JPEG, PNG, WebP 중 하나를 고릅니다. 원본 형식과 달라도 선택한 형식으로 변환되어 저장됩니다.</li>
          <li><strong>최대 해상도 선택</strong> — 800px, 1200px, 1920px, 2560px, 4096px 중 고르면 가로·세로 중 긴 쪽이 그 값을 넘지 않도록 비율을 유지한 채 줄어듭니다.</li>
          <li><strong>전체 압축</strong> — 버튼을 누르면 목록의 이미지가 한 장씩 순서대로 처리되고, 각 항목에 대기 중 / 압축 중 / 완료 / 실패 상태가 표시됩니다.</li>
          <li><strong>결과 확인 후 다운로드</strong> — 파일별 원본 용량, 압축 후 용량, 절감 비율과 전체 합계를 확인한 뒤 개별 또는 전체 다운로드합니다. 파일명 뒤에는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">_compressed</code>가 붙습니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          이미 완료된 이미지는 다시 압축하지 않으므로, 설정을 바꿔 다시 시도하고 싶다면 해당 항목을 삭제한 뒤 다시 올리면 됩니다.
          여러 장을 전체 다운로드하면 ZIP으로 묶지 않고 파일이 하나씩 차례로 저장되며, 브라우저에 따라 &quot;여러 파일 다운로드 허용&quot; 확인 창이 뜰 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 이미지 압축은 어떻게 용량을 줄일까?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이미지 용량을 줄이는 방법은 크게 두 가지입니다. 하나는 <strong>해상도(픽셀 수)를 줄이는 것</strong>, 다른 하나는 <strong>같은 픽셀을 더 효율적으로 인코딩하는 것</strong>입니다.
          스마트폰 사진은 가로 4000px 이상인 경우가 많은데, 긴 변을 1920px로 줄이면 픽셀 수가 대략 4분의 1 수준으로 줄어들어 그만큼 저장할 정보가 적어집니다.
        </p>
        <p className="text-sm leading-relaxed">
          품질 값은 주로 손실 압축(JPEG, WebP)에서 의미가 있습니다. 손실 압축은 사람 눈이 잘 알아채지 못하는 미세한 색 변화와 세부 정보를 덜어내는 방식이라,
          품질을 낮출수록 용량은 줄지만 경계선 주변 번짐이나 블록 모양 노이즈가 생길 수 있습니다. 반면 PNG는 무손실 형식이어서 품질 값을 바꿔도
          JPEG·WebP만큼 용량 차이가 크지 않을 수 있습니다. 사진처럼 색이 복잡한 이미지를 PNG로 저장하면 오히려 용량이 커지는 경우도 흔합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📌 실제 활용 사례
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">상황</th>
                <th className="text-left py-2 px-2">추천 설정 예시</th>
                <th className="text-left py-2 px-2">이유</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">블로그·쇼핑몰 상세 이미지</td><td className="py-2 px-2">WebP, 75~80%, 1200~1920px</td><td className="py-2 px-2">페이지 로딩 속도와 화질의 균형</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">메신저·이메일 첨부</td><td className="py-2 px-2">JPEG, 70~80%, 1920px</td><td className="py-2 px-2">받는 쪽 기기·프로그램 호환성이 가장 넓음</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">SNS 프로필·썸네일</td><td className="py-2 px-2">JPEG 또는 WebP, 60~80%, 800px</td><td className="py-2 px-2">작게 표시되므로 큰 해상도가 불필요</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">로고·아이콘·투명 배경 이미지</td><td className="py-2 px-2">PNG 또는 WebP</td><td className="py-2 px-2">투명 영역 유지 필요</td></tr>
              <tr><td className="py-2 px-2">업로드 용량 제한이 있는 서류 제출</td><td className="py-2 px-2">JPEG, 60~80%, 1200~1920px</td><td className="py-2 px-2">글자가 읽히는지 확인하며 단계적으로 낮추기</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          위 설정은 일반적인 출발점일 뿐이며, 이미지 내용에 따라 결과가 달라지니 압축 후 직접 확인하는 것을 권장합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>투명 배경</strong> — 투명 영역이 있는 PNG를 JPEG로 저장하면 JPEG가 투명도를 지원하지 않아 투명 부분이 유지되지 않습니다. 투명 배경이 필요하면 PNG나 WebP를 선택하세요.</li>
          <li><strong>이미 압축된 파일</strong> — 메신저에서 받은 사진처럼 이미 압축된 이미지는 더 줄일 여지가 적어, 절감률이 낮거나 오히려 비슷한 용량이 나올 수 있습니다.</li>
          <li><strong>반복 압축</strong> — 손실 압축을 여러 번 반복하면 화질 저하가 누적됩니다. 가능하면 원본 파일에서 한 번에 원하는 설정으로 압축하세요.</li>
          <li><strong>업스케일 없음</strong> — 최대 해상도는 줄이는 기준일 뿐, 원본보다 작은 이미지를 크게 늘리지는 않습니다.</li>
          <li><strong>기기 성능</strong> — 모든 처리가 사용 중인 기기의 브라우저에서 이뤄지므로, 매우 큰 이미지를 많이 올리면 저사양 기기에서는 시간이 걸릴 수 있습니다.</li>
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
                <th className="text-left py-2 px-2">특징</th>
                <th className="text-left py-2 px-2">적합한 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">JPEG</td><td>손실 압축, 고압축률</td><td>사진, 복잡한 이미지</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">PNG</td><td>무손실, 투명 배경 지원</td><td>로고, 아이콘, 스크린샷</td></tr>
              <tr><td className="py-2 px-2 font-mono">WebP</td><td>고효율, 투명/애니 지원</td><td>웹 최적화 (권장)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 압축 품질 가이드
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>80~100%</strong> — 고화질 유지, 인쇄용/중요 사진</li>
          <li><strong>60~80%</strong> — <strong>웹사이트 최적</strong> (화질/용량 균형)</li>
          <li><strong>40~60%</strong> — SNS 업로드, 미리보기</li>
          <li><strong>20~40%</strong> — 최대 압축, 화질 저하 감수</li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 압축 팁</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            모르겠으면 <strong>WebP 75%</strong>. 대부분의 웹 사진에서 <strong>화질/용량 최적</strong>입니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 웹사이트 이미지 최적화와 SEO
        </h2>
        <p className="text-sm leading-relaxed">
          구글은 <strong>Core Web Vitals</strong>를 검색 순위 지표로 사용하며, 그 중 <strong>LCP(Largest Contentful Paint)</strong>는
          가장 큰 콘텐츠가 표시되는 시간을 측정합니다.
          대부분 웹페이지의 가장 큰 콘텐츠는 이미지이므로, 이미지 최적화 = LCP 개선 = SEO 점수 향상입니다.
          LCP <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">2.5초 이내</code>가 &quot;좋음&quot; 등급이며,
          압축과 포맷 변환만으로 <strong>1~3초 단축</strong>이 가능합니다.
          PageSpeed Insights에서 &quot;이미지를 차세대 형식으로 제공&quot;이 뜬다면 <strong>WebP 변환</strong>이 필요하다는 신호입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 WebP vs JPG vs PNG 용량 비교
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          동일한 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">1920×1080</code> 사진 기준 대략적인 파일 크기 비교.
          실제 용량은 <strong>이미지 복잡도</strong>에 따라 달라집니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">형식</th>
                <th className="text-left py-2 px-2">품질 80%</th>
                <th className="text-left py-2 px-2">품질 60%</th>
                <th className="text-left py-2 px-2">무손실</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">JPG</td><td>~250KB</td><td>~150KB</td><td>-</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">PNG</td><td>-</td><td>-</td><td>~2MB</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">WebP</td><td>~170KB</td><td>~100KB</td><td>~1.2MB</td></tr>
              <tr><td className="py-2 px-2 font-mono">절감률 (WebP vs JPG)</td><td>약 30% ↓</td><td>약 33% ↓</td><td>-</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '압축하면 원본 이미지가 변경되나요?',
            answer: '아니요, 원본 파일은 그대로 유지됩니다. 압축된 새 파일을 별도로 다운로드하는 방식이며, 브라우저에서 처리되어 서버로 전송되지 않습니다.',
          },
          {
            question: 'JPEG와 WebP 중 어떤 것을 선택해야 하나요?',
            answer: 'WebP는 같은 화질에서 JPEG보다 25~35% 작은 용량을 제공합니다. 최신 브라우저에서 지원되므로 웹용이라면 WebP를 권장합니다. 호환성이 중요하면 JPEG를 선택하세요.',
          },
          {
            question: '최대 해상도 설정은 왜 필요한가요?',
            answer: '고해상도 이미지(4000px 이상)는 웹에서 불필요하게 큽니다. 1920px(Full HD)로 제한하면 화질 차이 없이 파일 크기를 크게 줄일 수 있습니다.',
          },
          {
            question: '움직이는 GIF도 압축할 수 있나요?',
            answer: 'GIF 파일을 올릴 수는 있지만, 결과는 JPEG·PNG·WebP 정지 이미지로 저장되어 애니메이션은 유지되지 않습니다. 움직이는 이미지를 그대로 줄이고 싶다면 GIF 전용 도구를 사용하는 편이 좋습니다.',
          },
          {
            question: '사진에 들어 있는 촬영 정보(EXIF)는 어떻게 되나요?',
            answer: '압축 과정에서 이미지를 새로 인코딩하기 때문에 촬영 기기·위치 같은 메타데이터는 일반적으로 결과 파일에 남지 않습니다. 다만 민감한 정보가 걱정된다면 결과 파일의 속성을 한 번 확인해 보세요.',
          },
        ]}
      />
    </div>
  );
}
