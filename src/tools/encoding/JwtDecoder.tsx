'use client';

import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { CopyButton } from '@/components/ui/CopyButton';

interface JwtParts {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

export function JwtDecoder() {
  const [input, setInput] = useState('');
  const [decoded, setDecoded] = useState<JwtParts | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!input.trim()) {
      setDecoded(null);
      setError('');
      return;
    }

    try {
      const parts = input.trim().split('.');
      if (parts.length !== 3) {
        throw new Error('JWT는 3개의 부분(header.payload.signature)으로 구성되어야 합니다.');
      }

      const decodeBase64Url = (str: string): string => {
        const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
        const padding = '='.repeat((4 - (base64.length % 4)) % 4);
        const binary = atob(base64 + padding);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        return new TextDecoder('utf-8').decode(bytes);
      };

      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));

      setDecoded({
        header,
        payload,
        signature: parts[2],
      });
      setError('');
    } catch (e) {
      setDecoded(null);
      setError(e instanceof Error ? e.message : '유효하지 않은 JWT 형식입니다.');
    }
  }, [input]);

  const formatTimestamp = (timestamp: number): string => {
    try {
      const date = new Date(timestamp * 1000);
      return date.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return String(timestamp);
    }
  };

  const isExpired = (): boolean => {
    if (!decoded?.payload.exp) return false;
    return (decoded.payload.exp as number) * 1000 < Date.now();
  };

  const hasTimeFields = decoded && (
    typeof decoded.payload.iat === 'number' ||
    typeof decoded.payload.exp === 'number' ||
    typeof decoded.payload.nbf === 'number'
  );

  return (
    <div className="space-y-4">
      <Textarea
        label="JWT 토큰"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
        rows={4}
        className="font-mono text-sm"
      />

      {error && (
        <Card variant="bordered" className="p-4 border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </Card>
      )}

      {decoded && (
        <div className="space-y-4">
          {typeof decoded.payload.exp === 'number' && (
            <div className={`p-3 rounded-lg text-sm ${
              isExpired()
                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
            }`}>
              {isExpired() ? '⚠️ 토큰이 만료되었습니다' : '✓ 토큰이 유효합니다'}
              <span className="ml-2 text-gray-500">
                (만료: {formatTimestamp(decoded.payload.exp)})
              </span>
            </div>
          )}

          <Card variant="bordered" className="p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-red-500">HEADER</h3>
              <CopyButton text={JSON.stringify(decoded.header, null, 2)} size="sm" />
            </div>
            <pre className="text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded overflow-x-auto">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </Card>

          <Card variant="bordered" className="p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-purple-500">PAYLOAD</h3>
              <CopyButton text={JSON.stringify(decoded.payload, null, 2)} size="sm" />
            </div>
            <pre className="text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded overflow-x-auto">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>

            {hasTimeFields && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 space-y-1">
                {typeof decoded.payload.iat === 'number' && (
                  <div>발급 시간 (iat): {formatTimestamp(decoded.payload.iat)}</div>
                )}
                {typeof decoded.payload.exp === 'number' && (
                  <div>만료 시간 (exp): {formatTimestamp(decoded.payload.exp)}</div>
                )}
                {typeof decoded.payload.nbf === 'number' && (
                  <div>시작 시간 (nbf): {formatTimestamp(decoded.payload.nbf)}</div>
                )}
              </div>
            )}
          </Card>

          <Card variant="bordered" className="p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-blue-500">SIGNATURE</h3>
              <CopyButton text={decoded.signature} size="sm" />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              서명 검증을 위해서는 비밀 키가 필요합니다.
            </p>
            <code className="text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded block overflow-x-auto break-all">
              {decoded.signature}
            </code>
          </Card>
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          JWT 구조
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li><span className="text-red-500 font-medium">Header</span>: 알고리즘(alg), 토큰 타입(typ)</li>
          <li><span className="text-purple-500 font-medium">Payload</span>: 클레임(claims) - sub, iss, exp, iat 등</li>
          <li><span className="text-blue-500 font-medium">Signature</span>: Header + Payload + Secret으로 생성</li>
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔑 JWT 디코더란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">JWT는 점(.)으로 구분된 세 토막에 사용자 정보를 담는 인증 토큰 규격입니다(RFC 7519).</strong>{' '}
          <strong>Header</strong>는 서명 알고리즘, <strong>Payload</strong>는 사용자 ID나 권한 같은 클레임, <strong>Signature</strong>는 앞 두 부분을 비밀 키로 묶은 위변조 방지 코드입니다.
          이 도구는 점으로 분리된 세 부분을 <strong>Base64url로 디코딩</strong>해 사람이 읽을 수 있는 JSON으로 풀어 주고, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">exp</code> 클레임이 있으면 현재 시각과 비교해 <strong>만료 여부도 표시</strong>합니다.
          로컬에서만 처리되며 입력한 토큰이 어디로도 전송되지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>토큰 붙여넣기</strong> — 입력창에 JWT 문자열을 그대로 붙여넣습니다. 앞뒤 공백은 자동으로 무시되며, 별도 버튼 없이 입력과 동시에 디코딩됩니다.</li>
          <li><strong>만료 배지 확인</strong> — Payload에 숫자형 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">exp</code>가 있으면 상단에 초록색(유효) 또는 빨간색(만료) 배지와 만료 시각이 표시됩니다.</li>
          <li><strong>Header·Payload 읽기</strong> — 각 부분이 들여쓰기된 JSON으로 펼쳐집니다. iat, exp, nbf 값은 Payload 아래에 사람이 읽을 수 있는 날짜·시간(브라우저의 현지 시간대 기준)으로 함께 변환됩니다.</li>
          <li><strong>필요한 부분 복사</strong> — HEADER, PAYLOAD, SIGNATURE 카드마다 복사 버튼이 있어 이슈 공유나 로그 비교에 바로 붙여넣을 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ 디코딩 원리: Base64url은 어떻게 풀리나</h2>
        <p className="text-sm leading-relaxed mb-3">
          JWT의 각 토막은 JSON을 <strong>Base64url</strong>로 인코딩한 문자열입니다. Base64url은 일반 Base64에서 URL에 문제가 되는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">+</code>를 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">-</code>로, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">/</code>를 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">_</code>로 바꾸고 끝의 패딩(=)을 생략한 형태입니다.
          이 도구는 문자를 원래대로 되돌리고 길이가 4의 배수가 되도록 패딩을 다시 붙인 뒤 디코딩하고, 결과를 JSON으로 파싱합니다. 키가 전혀 필요 없는 단순 변환이라는 점이 핵심입니다.
        </p>
        <div className="text-sm p-3 rounded bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 font-mono break-all space-y-1">
          <div><span className="text-gray-500 dark:text-gray-400">인코딩된 Header:</span> eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9</div>
          <div><span className="text-gray-500 dark:text-gray-400">디코딩 결과:</span> {'{"alg":"HS256","typ":"JWT"}'}</div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔐 서명 알고리즘 비교</h2>
        <p className="text-sm leading-relaxed mb-3">
          Header의 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">alg</code> 값을 보면 이 토큰이 어떤 방식으로 서명됐는지 알 수 있습니다. 자주 보이는 값은 다음과 같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="p-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">alg</th>
                <th className="p-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">방식</th>
                <th className="p-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">검증에 필요한 키</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="p-2 font-mono">HS256</td>
                <td className="p-2">HMAC + SHA-256 (대칭키)</td>
                <td className="p-2">발급자와 같은 비밀 키</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="p-2 font-mono">RS256</td>
                <td className="p-2">RSA 서명 + SHA-256 (비대칭키)</td>
                <td className="p-2">발급자의 공개 키</td>
              </tr>
              <tr>
                <td className="p-2 font-mono">ES256</td>
                <td className="p-2">ECDSA P-256 + SHA-256 (비대칭키)</td>
                <td className="p-2">발급자의 공개 키</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          대칭키 방식은 검증하는 쪽도 서명할 수 있는 키를 갖게 되므로, 여러 서비스가 토큰을 검증해야 하는 구조에서는 공개 키만 나눠 주면 되는 비대칭키 방식이 주로 쓰입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💼 실제 활용 사례</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>401/403 오류 원인 추적</strong> — API가 인증 실패를 반환할 때 토큰의 exp가 이미 지났는지, aud나 iss가 기대한 값과 다른지 먼저 확인합니다.</li>
          <li><strong>권한(scope·role) 확인</strong> — 로그인한 계정의 토큰에 필요한 권한 클레임이 실제로 들어 있는지 눈으로 점검합니다.</li>
          <li><strong>시간 차이 문제 확인</strong> — 발급 직후 거부되는 토큰은 nbf나 iat가 서버 시계보다 앞서 있는 경우가 있어, 변환된 시각을 비교해 보면 단서가 됩니다.</li>
          <li><strong>OAuth·OIDC 연동 학습</strong> — 외부 로그인 제공자가 발급한 ID 토큰에 어떤 클레임이 담기는지 구조를 파악할 때 유용합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 JWT 주요 클레임</h2>
        <div className="text-sm space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>iss</strong> (Issuer): 토큰 발급자</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>sub</strong> (Subject): 토큰 주체 (주로 사용자 ID)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>aud</strong> (Audience): 토큰 대상</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>exp</strong> (Expiration): 만료 시간 (Unix timestamp)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>iat</strong> (Issued At): 발급 시간</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>nbf</strong> (Not Before): 토큰 활성화 시간</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛡️ JWT 다룰 때 자주 빠지는 함정</h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">alg: none 공격</strong> — 2015년 공개된 취약점. Header의 alg를 &quot;none&quot;으로 바꾸고 Signature를 비워 보내면 일부 라이브러리가 무서명 토큰을 받아들였습니다. 서버에서 <strong>허용된 알고리즘 목록(HS256, RS256 등)을 명시적으로 검증</strong>해야 합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">Payload는 암호화가 아님</strong> — Base64url을 풀기만 하면 누구나 내용을 봅니다. 비밀번호·주민번호·카드번호처럼 노출되면 안 되는 정보를 넣지 마세요.</li>
          <li><strong className="text-gray-900 dark:text-white">저장 위치</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">localStorage</code>는 XSS에 취약합니다. <strong>HttpOnly Secure 쿠키</strong> 또는 <strong>메모리 보관</strong>이 권장됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">토큰 폐기 대응</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">exp</code>만 믿지 말고 서버에서 <strong>블랙리스트</strong>나 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">jti</code> 기반 사용 추적을 함께 운용하세요.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 이 도구의 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>점으로 구분된 세 부분(JWS 형식)만 지원</strong>합니다. 다섯 부분으로 이루어진 암호화 토큰(JWE)은 복호화 키 없이는 내용을 볼 수 없어 오류로 표시됩니다.</li>
          <li><strong>&quot;유효&quot; 배지는 만료 시각만 본 결과</strong>입니다. 서명이 맞는지, nbf 이전인지, 발급자가 올바른지는 판단하지 않으므로 실제 유효성은 서버 검증 결과를 기준으로 삼아야 합니다.</li>
          <li>Payload에 한글 같은 비ASCII 문자가 들어 있으면 디코딩 방식상 <strong>글자가 깨져 보일 수 있습니다</strong>. 영문·숫자로 된 클레임은 정상적으로 표시됩니다.</li>
          <li>운영 환경 토큰은 유효 기간 동안 실제 권한을 가지므로, 브라우저 로컬 처리 도구라도 화면 공유나 캡처 시 노출에 주의하세요.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 보안 주의</p>
        <p className="text-red-800 dark:text-red-300"><strong>서명 검증은 절대 브라우저에서 하지 마세요.</strong> HMAC의 비밀 키나 RSA/ECDSA의 키가 노출되면 토큰 시스템 전체가 무력화됩니다. 검증은 서버에서 <strong>jose, jsonwebtoken</strong> 같은 검증된 라이브러리로 진행해야 합니다.</p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: 'JWT 디코딩은 안전한가요?', answer: 'JWT의 Header와 Payload는 암호화가 아닌 Base64url 인코딩이라 누구나 디코딩할 수 있습니다. 그래서 비밀번호나 카드번호 등 민감한 정보는 절대 Payload에 넣으면 안 됩니다. 변조 방지는 Signature만으로 이루어집니다.' },
          { question: '토큰 만료 확인은 어떻게 하나요?', answer: 'Payload의 exp(expiration) 클레임을 현재 Unix timestamp와 비교합니다. 이 도구는 자동으로 비교해 만료 여부를 색상으로 표시하며, 보통 액세스 토큰은 15분~1시간, 리프레시 토큰은 며칠~수주로 설정하는 편입니다.' },
          { question: 'JWT의 서명 검증도 가능한가요?', answer: '서명 검증에는 HMAC의 비밀 키 또는 RSA/ECDSA의 공개 키가 필요하며, 키가 노출되면 토큰이 무력화되므로 브라우저에서 수행하는 것은 권장되지 않습니다. 이 도구는 의도적으로 디코딩만 수행하고, 서명 검증은 서버에서 jose, jsonwebtoken 같은 검증된 라이브러리로 진행해야 합니다.' },
          { question: 'Bearer 접두사가 붙은 값을 그대로 넣어도 되나요?', answer: 'Authorization 헤더에서 복사하면 앞에 "Bearer "가 붙어 있는 경우가 많습니다. 이 도구는 접두사를 자동으로 제거하지 않으므로, "Bearer "를 지우고 eyJ로 시작하는 토큰 부분만 붙여넣어야 올바르게 디코딩됩니다.' },
          { question: '세션 쿠키 방식과 JWT는 무엇이 다른가요?', answer: '세션 방식은 서버가 로그인 상태를 저장하고 클라이언트는 식별자만 들고 다니는 반면, JWT는 필요한 정보를 토큰 자체에 담고 서명으로 무결성을 보장합니다. 서버 저장소 조회 없이 검증할 수 있다는 장점이 있지만, 발급된 토큰을 즉시 무효화하기는 세션보다 어렵습니다.' },
        ]}
      />
    </div>
  );
}
