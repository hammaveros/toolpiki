'use client';

import { useState, useCallback } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
};

function sniffBase64Extension(base64: string): string {
  const b64 = base64.replace(/\s/g, '');
  if (b64.startsWith('iVBOR')) return 'png';
  if (b64.startsWith('/9j/')) return 'jpg';
  if (b64.startsWith('R0lGOD')) return 'gif';
  // RIFF....WEBP
  if (b64.startsWith('UklGR')) {
    try {
      const head = atob(b64.slice(0, 16));
      if (head.slice(8, 12) === 'WEBP') return 'webp';
    } catch {
      // ignore
    }
  }
  return 'png';
}

function getExtensionFromDataUrl(dataUrl: string): string {
  const match = /^data:([^;,]+)[^,]*,([\s\S]*)$/.exec(dataUrl.trim());
  if (!match) return sniffBase64Extension(dataUrl.trim());
  const mime = match[1].toLowerCase();
  return MIME_EXTENSIONS[mime] ?? sniffBase64Extension(match[2]);
}

export function Base64Image() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [image, setImage] = useState<string | null>(null);
  const [base64Input, setBase64Input] = useState('');
  const [base64Output, setBase64Output] = useState('');
  const [decodedImage, setDecodedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [includePrefix, setIncludePrefix] = useState(true);

  const handleImageUpload = useCallback((file: File) => {
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImage(dataUrl);

      if (includePrefix) {
        setBase64Output(dataUrl);
      } else {
        setBase64Output(dataUrl.split(',')[1]);
      }
    };
    reader.readAsDataURL(file);
  }, [includePrefix]);

  const handleDecode = () => {
    setError('');
    try {
      let dataUrl = base64Input.trim();

      // data URL 형식이 아니면 추가
      if (!dataUrl.startsWith('data:')) {
        // 이미지 타입 추측
        if (dataUrl.startsWith('/9j/')) {
          dataUrl = `data:image/jpeg;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('iVBOR')) {
          dataUrl = `data:image/png;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('R0lGOD')) {
          dataUrl = `data:image/gif;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('UklGR')) {
          dataUrl = `data:image/webp;base64,${dataUrl}`;
        } else {
          dataUrl = `data:image/png;base64,${dataUrl}`;
        }
      }

      // 이미지 로드 테스트
      const img = new Image();
      img.onload = () => {
        setDecodedImage(dataUrl);
        setError('');
      };
      img.onerror = () => {
        setError('유효하지 않은 이미지 데이터입니다.');
        setDecodedImage(null);
      };
      img.src = dataUrl;
    } catch {
      setError('Base64 디코딩 중 오류가 발생했습니다.');
      setDecodedImage(null);
    }
  };

  const handleDownload = () => {
    if (!decodedImage) return;

    const link = document.createElement('a');
    link.download = `decoded_image.${getExtensionFromDataUrl(decodedImage)}`;
    link.href = decodedImage;
    link.click();
  };

  const formatSize = (str: string): string => {
    const bytes = new Blob([str]).size;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'encode' ? 'primary' : 'secondary'}
          onClick={() => setMode('encode')}
        >
          이미지 → Base64
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          Base64 → 이미지
        </Button>
      </div>

      {mode === 'encode' ? (
        <>
          <FileUpload
            accept="image/*"
            onFileSelect={handleImageUpload}
            label="이미지 업로드"
            description="JPG, PNG, GIF, WebP 파일 지원"
          />

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includePrefix}
              onChange={(e) => {
                setIncludePrefix(e.target.checked);
                if (image) {
                  if (e.target.checked) {
                    setBase64Output(image);
                  } else {
                    setBase64Output(image.split(',')[1]);
                  }
                }
              }}
              className="rounded"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Data URL 접두사 포함 (data:image/...)
            </span>
          </label>

          {image && (
            <>
              <Card variant="bordered" className="p-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  업로드된 이미지
                </p>
                <img
                  src={image}
                  alt="Uploaded"
                  className="max-w-full h-auto rounded"
                  style={{ maxHeight: '200px' }}
                />
              </Card>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Base64 출력 ({formatSize(base64Output)})
                  </label>
                  <CopyButton text={base64Output} />
                </div>
                <Textarea
                  value={base64Output}
                  readOnly
                  rows={6}
                  className="font-mono text-xs"
                />
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <Textarea
            label="Base64 입력"
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
            placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA... 또는 iVBORw0KGgoAAAANSUhEUgAA..."
            rows={6}
            className="font-mono text-xs"
          />

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div className="flex gap-2">
            <Button onClick={handleDecode}>변환</Button>
            {decodedImage && (
              <Button variant="secondary" onClick={handleDownload}>
                다운로드
              </Button>
            )}
            <Button variant="secondary" onClick={() => { setBase64Input(''); setDecodedImage(null); setError(''); }}>
              초기화
            </Button>
          </div>

          {decodedImage && (
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                변환된 이미지
              </p>
              <img
                src={decodedImage}
                alt="Decoded"
                className="max-w-full h-auto rounded"
                style={{ maxHeight: '300px' }}
              />
            </Card>
          )}
        </>
      )}

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          사용 예시
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• CSS: background-image: url(data:image/png;base64,...);</li>
          <li>• HTML: &lt;img src=&quot;data:image/png;base64,...&quot; /&gt;</li>
          <li>• JSON: 이미지를 텍스트로 저장/전송</li>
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
          🖼️ Base64 이미지 변환이란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">이미지를 텍스트 문자열로 인코딩/디코딩하는 도구.</strong>{' '}
          <strong>Base64</strong>로 변환된 이미지는 <strong>HTML/CSS/JavaScript</strong> 코드에 직접 삽입할 수 있어 외부 파일 의존성을 줄입니다.
          이메일 템플릿, 단일 HTML 배포, <strong>API 데이터 전송</strong>에 널리 쓰이며, 처리는 전부 브라우저에서 이뤄져 외부 서버로 전송되지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <p className="text-sm leading-relaxed mb-2">
          상단 버튼으로 두 가지 모드를 전환해서 씁니다.
        </p>
        <div className="space-y-3 text-sm leading-relaxed">
          <div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">이미지 → Base64 (인코딩)</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>이미지 파일을 업로드 영역에 끌어다 놓거나 클릭해서 선택합니다.</li>
              <li>업로드된 이미지 미리보기와 함께 Base64 문자열이 바로 생성됩니다.</li>
              <li><strong>Data URL 접두사 포함</strong> 체크박스로 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/png;base64,</code> 같은 앞부분을 붙일지 뺄지 고릅니다. 체크를 바꾸면 결과가 즉시 다시 표시됩니다.</li>
              <li>출력 옆에 표시되는 크기(B/KB/MB)를 확인하고 복사 버튼으로 가져갑니다.</li>
            </ol>
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">Base64 → 이미지 (디코딩)</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Base64 문자열을 입력창에 붙여 넣습니다. 접두사가 있어도 되고 없어도 됩니다.</li>
              <li><strong>변환</strong>을 누르면 시작 문자로 형식을 추정해 이미지를 불러오고 미리보기를 보여 줍니다.</li>
              <li>정상적으로 표시되면 <strong>다운로드</strong> 버튼으로 파일을 저장하고, 다른 값을 넣으려면 <strong>초기화</strong>를 누릅니다.</li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ Base64 인코딩 원리
        </h2>
        <p className="text-sm leading-relaxed mb-2">
          이미지 파일은 0과 1로 이뤄진 바이너리 데이터라서 그대로는 HTML이나 JSON 같은 텍스트 안에 넣을 수 없습니다.
          Base64는 바이너리를 <strong>3바이트(24비트)씩 묶어 6비트 4조각</strong>으로 나눈 뒤, 각 조각을
          A~Z, a~z, 0~9, +, / 로 이뤄진 64개 문자 중 하나로 바꾸는 방식입니다.
          마지막 묶음이 3바이트가 안 되면 끝에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">=</code> 패딩이 붙습니다.
        </p>
        <p className="text-sm leading-relaxed">
          3바이트가 4글자가 되므로 결과는 원본의 약 4/3배가 됩니다. 아래는 계산상 대략적인 크기 예시입니다(접두사 제외).
        </p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">원본 크기</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Base64 크기(약)</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">인라인 적합도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">3KB 아이콘</td><td className="py-2 px-2">4KB</td><td className="py-2 px-2">적합</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">30KB 배너</td><td className="py-2 px-2">40KB</td><td className="py-2 px-2">상황에 따라</td></tr>
              <tr><td className="py-2 px-2">300KB 사진</td><td className="py-2 px-2">400KB</td><td className="py-2 px-2">외부 파일 권장</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 실제 활용 사례
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>CSS 스프라이트 대체</strong> — 작은 아이콘을 스타일시트에 직접 넣어 별도 이미지 요청을 줄입니다.</li>
          <li><strong>단일 파일 보고서</strong> — 차트나 로고를 HTML 하나에 담아 첨부 파일 없이 공유할 때 씁니다.</li>
          <li><strong>API 요청 본문</strong> — JSON 필드로 이미지를 주고받는 API에는 접두사 없는 순수 Base64를 넣는 경우가 많습니다.</li>
          <li><strong>디버깅</strong> — 로그나 응답에 찍힌 Base64 값이 실제로 어떤 이미지인지 디코딩 모드로 바로 확인할 수 있습니다.</li>
          <li><strong>테스트 데이터</strong> — 단위 테스트나 목업에 작은 이미지를 문자열 상수로 넣어 둘 때 유용합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 이미지 형식별 Base64 시그니처
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">형식</th>
                <th className="text-left py-2 px-2">MIME 타입</th>
                <th className="text-left py-2 px-2">Base64 시작 문자</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG</td><td>image/jpeg</td><td className="font-mono">/9j/</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>image/png</td><td className="font-mono">iVBOR</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">GIF</td><td>image/gif</td><td className="font-mono">R0lGOD</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP</td><td>image/webp</td><td className="font-mono">UklGR</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Base64 이미지 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>작은 이미지에 적합</strong> — 아이콘/로고 등 <strong>10KB 미만</strong> 권장</li>
          <li><strong>Data URL 접두사</strong> — CSS/HTML 사용 시 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/...</code> 형식 필요</li>
          <li><strong>용량 증가</strong> — 인코딩 시 원본 대비 <strong>약 33% 증가</strong></li>
          <li><strong>캐싱 불가</strong> — 인라인 이미지는 브라우저 <strong>캐싱 불가</strong>, 반복 다운로드</li>
          <li><strong>이메일 첨부</strong> — HTML 이메일 직접 삽입에 유용</li>
        </ul>
        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 주의</p>
          <p className="text-amber-800 dark:text-amber-300">
            <strong>큰 이미지는 외부 파일</strong>로 두는 게 낫습니다. 인라인 Base64는 캐싱이 안 돼 페이지 로딩이 느려집니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 알아 둘 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>자동 감지 범위</strong> — 접두사 없는 입력은 JPEG, PNG, GIF, WebP 네 가지만 시작 문자로 추정하고, 그 외에는 PNG로 가정합니다. SVG나 BMP 등은 접두사를 붙인 Data URL 형태로 넣는 게 안전합니다.</li>
          <li><strong>표시 크기 기준</strong> — 출력 옆 크기는 원본 파일이 아니라 생성된 문자열(접두사 포함 여부 반영)의 바이트 수입니다.</li>
          <li><strong>이미지 편집 없음</strong> — 리사이즈나 압축은 하지 않고 업로드한 파일을 그대로 인코딩합니다. 용량을 줄이려면 먼저 이미지를 압축한 뒤 변환하세요.</li>
          <li><strong>보안 의미 없음</strong> — Base64는 암호화가 아니라 표기 방식일 뿐이라 누구나 원래 이미지로 되돌릴 수 있습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'Base64 인코딩하면 이미지가 커지나요?',
            answer: '네, Base64 인코딩은 바이너리를 텍스트로 변환하므로 약 33% 정도 용량이 증가합니다. 작은 이미지에 적합합니다.',
          },
          {
            question: 'Data URL 접두사는 언제 필요한가요?',
            answer: 'HTML img 태그의 src나 CSS background-image에 직접 사용할 때는 data:image/...;base64, 접두사가 필요합니다. API 전송 시에는 순수 Base64만 사용하기도 합니다.',
          },
          {
            question: 'Base64 문자열에서 이미지 형식을 알 수 있나요?',
            answer: '네, Base64 시작 문자로 이미지 형식을 추측할 수 있습니다. 이 도구는 /9j/(JPEG), iVBOR(PNG) 등 시그니처를 자동 감지합니다.',
          },
          {
            question: '"유효하지 않은 이미지 데이터" 오류가 나요.',
            answer: '문자열 일부가 잘렸거나, 복사 과정에서 따옴표·변수명 같은 다른 텍스트가 섞인 경우가 흔합니다. 앞뒤 불필요한 문자를 지우고 전체 값을 다시 붙여 넣어 보세요. 접두사의 MIME 타입이 실제 형식과 다른지도 확인해 보면 좋습니다.',
          },
          {
            question: '다운로드한 파일 확장자는 어떻게 정해지나요?',
            answer: 'Data URL의 MIME 타입(image/jpeg, image/webp, image/svg+xml 등)을 보고 jpg, png, gif, webp, svg, bmp, ico 확장자를 자동으로 붙입니다. 접두사가 없으면 데이터 앞부분으로 PNG/JPEG/GIF/WebP를 판별하고, 알 수 없으면 png로 저장합니다.',
          },
        ]}
      />
    </div>
  );
}
