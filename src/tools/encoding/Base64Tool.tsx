'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Base64 문자열인지 감지
  const isBase64 = (str: string): boolean => {
    if (!str || str.length < 4) return false;
    // Base64 패턴: A-Z, a-z, 0-9, +, /, = 만 포함
    const base64Regex = /^[A-Za-z0-9+/]+=*$/;
    return base64Regex.test(str.replace(/\s/g, ''));
  };

  // 자동 변환
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!input.trim()) {
      setOutput('');
      setError('');
      return;
    }

    debounceRef.current = setTimeout(() => {
      try {
        if (mode === 'encode') {
          const encoded = btoa(
            encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
              String.fromCharCode(parseInt(p1, 16))
            )
          );
          setOutput(encoded);
          setError('');
        } else {
          const decoded = decodeURIComponent(
            Array.prototype.map
              .call(atob(input.replace(/\s/g, '')), (c: string) =>
                '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
              )
              .join('')
          );
          setOutput(decoded);
          setError('');
        }
      } catch {
        // 입력 중에는 에러 표시하지 않음
        setOutput('');
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, mode]);

  const handleEncode = () => {
    setError('');
    try {
      // UTF-8 지원 인코딩
      const encoded = btoa(
        encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
          String.fromCharCode(parseInt(p1, 16))
        )
      );
      setOutput(encoded);
      setMode('encode');
    } catch {
      setError('인코딩에 실패했습니다.');
    }
  };

  const handleDecode = () => {
    setError('');
    try {
      // UTF-8 지원 디코딩
      const decoded = decodeURIComponent(
        Array.prototype.map
          .call(atob(input), (c: string) =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
          )
          .join('')
      );
      setOutput(decoded);
      setMode('decode');
    } catch {
      setError('유효한 Base64 문자열이 아닙니다. A-Z, a-z, 0-9, +, /, = 문자만 사용되어야 합니다.');
    }
  };

  const handleExample = () => {
    if (mode === 'encode') {
      setInput('안녕하세요! Hello, World!');
    } else {
      setInput('7JWI64WV7ZWY7IS47JqUISBIZWxsbywgV29ybGQh');
    }
    setOutput('');
    setError('');
  };

  const handleSwap = () => {
    setInput(output);
    setOutput('');
    setError('');
  };

  return (
    <div className="space-y-2">
      {/* 입력 */}
      <div>
        <Textarea
          label={mode === 'encode' ? '인코딩할 텍스트' : '디코딩할 Base64'}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError('');
          }}
          placeholder={
            mode === 'encode'
              ? '인코딩할 텍스트를 입력하세요...'
              : 'Base64 문자열을 입력하세요...'
          }
          rows={6}
          error={error}
        />
      </div>

      {/* 버튼 */}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={handleEncode}>
          인코딩 (텍스트 → Base64)
        </Button>
        <Button variant="secondary" onClick={handleDecode}>
          디코딩 (Base64 → 텍스트)
        </Button>
        <Button variant="secondary" onClick={handleExample}>
          예시 입력
        </Button>
        {output && (
          <Button variant="ghost" onClick={handleSwap}>
            ↕ 입력/출력 교체
          </Button>
        )}
      </div>

      {/* 출력 */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            결과 {mode === 'encode' ? '(Base64)' : '(텍스트)'}
          </label>
          {output && <CopyButton text={output} />}
        </div>
        <Textarea
          value={output}
          readOnly
          placeholder="결과가 여기에 표시됩니다."
          rows={6}
          className="bg-gray-50 dark:bg-gray-800/50 font-mono"
        />
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔐 Base64 인코딩이란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Base64는 바이너리를 텍스트로 안전하게 옮기기 위한 인코딩입니다.</strong>{' '}
          1987년 <strong>RFC 1421</strong> 초안에 처음 등장한 이후 PEM, MIME(RFC 2045)을 거쳐 지금까지 표준으로 자리잡았습니다.
          0~255의 바이너리 값을 <strong>6비트씩 끊어 A-Z, a-z, 0-9, +, / 의 64개 문자</strong>로 매핑하고, 4의 배수로 맞추기 위해 부족한 자리에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">=</code>(패딩)을 채웁니다.
          크기는 <strong>약 4/3배(33%↑)</strong>로 늘지만, 라우터나 메일 게이트웨이가 데이터를 임의로 깨뜨리지 않도록 보호해 줍니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>인코딩</strong>: 입력창에 일반 텍스트를 넣고 <strong>인코딩 (텍스트 → Base64)</strong> 버튼을 누르면 결과창에 Base64 문자열이 나옵니다. 이후로는 입력을 고칠 때마다 약 0.3초 뒤 결과가 자동으로 갱신됩니다.</li>
          <li><strong>디코딩</strong>: Base64 문자열을 붙여넣고 <strong>디코딩 (Base64 → 텍스트)</strong> 버튼을 누르면 원래 텍스트로 복원됩니다. 형식이 올바르지 않으면 입력창 아래에 오류 안내가 표시됩니다.</li>
          <li><strong>결과 복사</strong>: 결과가 생기면 결과창 오른쪽 위에 복사 버튼이 나타나 한 번에 클립보드로 옮길 수 있습니다.</li>
          <li><strong>입력/출력 교체</strong>: 결과를 다시 입력으로 옮기고 싶을 때 사용합니다. 인코딩 결과를 옮긴 뒤 디코딩 버튼을 누르면 원문이 정확히 복원되는지 바로 검증할 수 있습니다.</li>
          <li><strong>예시 입력</strong>: 현재 모드에 맞는 샘플(한글과 영문이 섞인 문장 또는 그 Base64 값)을 채워 넣어 동작을 빠르게 확인할 수 있습니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          변환은 모두 브라우저 안에서 자바스크립트로 처리되므로 입력한 텍스트를 서버로 보내지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔢 변환 원리 한눈에 보기</h2>
        <p className="text-sm leading-relaxed mb-3">
          Base64는 입력을 <strong>3바이트(24비트)씩</strong> 묶은 뒤 이를 <strong>6비트 4덩어리</strong>로 나눠 각 값(0~63)을 문자 표에서 찾아 바꿉니다.
          예를 들어 &quot;Man&quot;은 01001101 01100001 01101110 → 010011 010110 000101 101110 → 19, 22, 5, 46 → <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">TWFu</code>가 됩니다.
          마지막 묶음이 1~2바이트뿐이면 0비트로 채워 계산하고, 비어 있는 자리는 = 로 표시합니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white">
              <tr>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">원문</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">바이트 수</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Base64 결과</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">M</td><td className="px-3 py-2">1</td><td className="px-3 py-2">TQ==</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Ma</td><td className="px-3 py-2">2</td><td className="px-3 py-2">TWE=</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Man</td><td className="px-3 py-2">3</td><td className="px-3 py-2">TWFu</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Hello</td><td className="px-3 py-2">5</td><td className="px-3 py-2">SGVsbG8=</td></tr>
              <tr><td className="px-3 py-2">한</td><td className="px-3 py-2">3 (UTF-8)</td><td className="px-3 py-2">7ZWc</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          한글 한 글자는 UTF-8에서 보통 3바이트이므로 Base64로 바꾸면 4문자가 됩니다. 영문보다 한글 문장의 결과가 훨씬 길어 보이는 이유입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 실무에서 자주 마주치는 상황</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>이미지를 HTML에 임베드</strong>: 5KB 이하 아이콘은 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/png;base64,iVBOR...</code> 형식으로 박아 넣어 HTTP 요청 1건을 줄이는 경우가 많습니다. CSS 스프라이트의 대체재로도 쓰입니다.</li>
          <li><strong>API 응답에 PDF/이미지 포함</strong>: JSON에 바이너리를 그대로 넣을 수 없어 Base64 문자열로 감싸 보냅니다. AWS S3 pre-signed URL이 부담스러운 작은 미리보기에 적합합니다.</li>
          <li><strong>Basic 인증 헤더</strong>: <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Authorization: Basic dXNlcjpwYXNz</code> 형식. user:pass 를 Base64로 묶을 뿐 <strong>암호화가 아니므로 반드시 HTTPS와 함께</strong> 써야 합니다.</li>
          <li><strong>JWT 토큰</strong>: Header와 Payload가 점(.)으로 구분되며 <strong>Base64url</strong>(패딩 없음, +→-, /→_) 변형을 사용합니다. 일반 Base64를 그대로 URL에 넣으면 +가 공백으로 해석되는 문제가 있습니다.</li>
          <li><strong>QR 코드용 페이로드 압축</strong>: 짧은 바이너리를 한 줄로 직렬화할 때 사용합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 인코딩 시 주의할 점</h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">UTF-8 멀티바이트 문자</strong> — 한글이나 이모지를 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">btoa()</code>에 바로 넣으면 InvalidCharacterError가 납니다. 이 도구는 내부적으로 UTF-8 바이트로 변환한 뒤 Base64를 적용하므로 안전합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">줄바꿈 처리</strong> — 76자마다 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">\r\n</code>이 들어간 Base64는 MIME 표준에서 허용되지만 <strong>JSON이나 헤더에서는 빼야</strong> 합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">원문 추측이 매우 쉬움</strong> — 비밀번호나 토큰을 &quot;가리는 용도&quot;로 쓰면 안 됩니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 보안 주의</p>
        <p className="text-red-800 dark:text-red-300">Base64는 누구나 1초 만에 풀 수 있는 인코딩일 뿐 <strong>암호화가 아닙니다</strong>. 비밀번호 보호에는 bcrypt/Argon2, 통신 보호에는 HTTPS/TLS를 써야 합니다.</p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📌 이 도구로 할 수 있는 것과 없는 것</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>텍스트 전용</strong>: 입력창에 붙여넣은 텍스트를 UTF-8 기준으로 변환합니다. 이미지나 PDF 같은 파일을 직접 올려 Base64로 바꾸는 기능은 없습니다.</li>
          <li><strong>표준 Base64 기준</strong>: 디코딩은 A-Z, a-z, 0-9, +, /, = 로 이루어진 표준 Base64를 대상으로 합니다. JWT처럼 - 와 _ 를 쓰는 Base64url 문자열은 각각 + 와 / 로 바꾼 뒤 넣어야 합니다.</li>
          <li><strong>텍스트가 아닌 데이터</strong>: 원본이 이미지·압축 파일 같은 바이너리였다면 UTF-8 텍스트로 해석할 수 없어 디코딩 결과가 나오지 않거나 오류가 날 수 있습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '디코딩했더니 오류가 나요. 왜 그런가요?', answer: 'Base64에 없는 문자(-, _, 한글, 특수문자 등)가 섞였거나, 복사 과정에서 앞뒤 일부가 잘렸거나, 원본이 텍스트가 아닌 바이너리 데이터인 경우가 대부분입니다. 문자열 전체가 빠짐없이 복사됐는지 먼저 확인해 보세요.' },
          { question: '= 패딩 문자가 왜 붙나요? 빼도 되나요?', answer: '원본 길이가 3바이트 단위로 떨어지지 않을 때 4문자 블록을 채우려고 추가됩니다. RFC 4648의 Base64url 규격은 패딩을 생략해도 되며, JWT가 대표적인 예입니다. 일반 Base64는 보통 패딩을 유지합니다.' },
          { question: '큰 이미지를 Data URL로 박는 게 항상 좋은가요?', answer: '아닙니다. 5KB 이하의 작은 아이콘에만 유리합니다. 큰 이미지는 base64로 임베드하면 HTML 파일이 커져 초기 렌더링과 캐시 효율이 모두 떨어집니다. 보통 10KB 이상은 별도 파일로 두는 편이 빠릅니다.' },
          { question: 'Base64와 Base64url의 차이는?', answer: 'URL과 파일명에서 충돌하는 +와 /를 각각 -와 _로 바꾸고 패딩(=)을 생략한 변형이 Base64url(RFC 4648 §5)입니다. JWT, OAuth state 파라미터 등 URL 친화적 위치에서 사용됩니다.' },
          { question: '같은 텍스트는 항상 같은 Base64 결과가 나오나요?', answer: '네. Base64에는 키나 난수가 없어 같은 바이트열이면 언제 어디서 변환해도 결과가 같습니다. 다만 같은 글자라도 UTF-8과 EUC-KR처럼 문자 인코딩이 다르면 바이트가 달라지므로 결과도 달라집니다. 이 도구는 UTF-8 기준입니다.' },
        ]}
      />
    </div>
  );
}
