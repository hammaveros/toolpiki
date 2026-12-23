'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Button } from '@/components/ui/Button';

type MessageType = 'email' | 'slack' | 'sms' | 'kakaotalk';

interface LengthGuide {
  optimal: number;
  max: number;
  label: string;
}

const guides: Record<MessageType, LengthGuide> = {
  email: { optimal: 150, max: 500, label: '이메일' },
  slack: { optimal: 100, max: 300, label: '슬랙/팀즈' },
  sms: { optimal: 50, max: 70, label: 'SMS' },
  kakaotalk: { optimal: 100, max: 200, label: '카카오톡' },
};

export function MessageLengthChecker() {
  const [text, setText] = useState('');
  const [type, setType] = useState<MessageType>('email');

  const analysis = useMemo(() => {
    const charCount = text.length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lineCount = text ? text.split('\n').length : 0;
    const guide = guides[type];

    // 적정성 판단
    let status: 'short' | 'optimal' | 'long' | 'too-long';
    let statusText: string;
    let statusColor: string;

    if (charCount === 0) {
      status = 'short';
      statusText = '입력해주세요';
      statusColor = 'text-gray-400';
    } else if (charCount < guide.optimal * 0.3) {
      status = 'short';
      statusText = '짧음';
      statusColor = 'text-yellow-600 dark:text-yellow-400';
    } else if (charCount <= guide.optimal) {
      status = 'optimal';
      statusText = '적정';
      statusColor = 'text-green-600 dark:text-green-400';
    } else if (charCount <= guide.max) {
      status = 'long';
      statusText = '약간 김';
      statusColor = 'text-orange-600 dark:text-orange-400';
    } else {
      status = 'too-long';
      statusText = '너무 김';
      statusColor = 'text-red-600 dark:text-red-400';
    }

    // 진행률 (max 기준)
    const progress = Math.min((charCount / guide.max) * 100, 100);
    const optimalProgress = (guide.optimal / guide.max) * 100;

    return {
      charCount,
      wordCount,
      lineCount,
      status,
      statusText,
      statusColor,
      progress,
      optimalProgress,
      guide,
    };
  }, [text, type]);

  const typeOptions: { value: MessageType; label: string }[] = [
    { value: 'email', label: '이메일' },
    { value: 'slack', label: '슬랙/팀즈' },
    { value: 'sms', label: 'SMS' },
    { value: 'kakaotalk', label: '카카오톡' },
  ];

  return (
    <div className="space-y-2">
      {/* 메시지 타입 선택 */}
      <div className="flex gap-2">
        {typeOptions.map((option) => (
          <Button
            key={option.value}
            variant={type === option.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setType(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* 텍스트 입력 */}
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="메시지를 입력하세요..."
        rows={6}
      />

      {/* 결과 */}
      <Card variant="bordered" className="p-4">
        {/* 상태 표시 */}
        <div className="flex items-center justify-between mb-4">
          <span className={`text-2xl font-bold ${analysis.statusColor}`}>
            {analysis.statusText}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {analysis.charCount}자 / {analysis.guide.max}자
          </span>
        </div>

        {/* 프로그레스 바 */}
        <div className="relative h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          {/* 적정 구간 표시 */}
          <div
            className="absolute top-0 h-full bg-green-200 dark:bg-green-900"
            style={{ width: `${analysis.optimalProgress}%` }}
          />
          {/* 현재 진행률 */}
          <div
            className={`absolute top-0 h-full transition-all duration-200 ${
              analysis.status === 'too-long'
                ? 'bg-red-500'
                : analysis.status === 'long'
                ? 'bg-orange-500'
                : analysis.status === 'optimal'
                ? 'bg-green-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${analysis.progress}%` }}
          />
        </div>

        {/* 기준 설명 */}
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
          <span>0</span>
          <span>적정 {analysis.guide.optimal}자</span>
          <span>최대 {analysis.guide.max}자</span>
        </div>

        {/* 상세 정보 */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">글자</p>
            <p className="font-medium">{analysis.charCount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">단어</p>
            <p className="font-medium">{analysis.wordCount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">줄</p>
            <p className="font-medium">{analysis.lineCount}</p>
          </div>
        </div>
      </Card>

      {/* 팁 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 이메일: 150자 이내 요약 → 본문 상세</p>
        <p>• 슬랙/팀즈: 스크롤 없이 읽히는 길이 권장</p>
        <p>• SMS: 70자 초과 시 장문 문자(LMS)로 전환</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <section className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">메시지 길이 체커란?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">메시지 길이 체커는 이메일·슬랙/팀즈·SMS·카카오톡 등 플랫폼별 권장 메시지 길이를 실시간으로 확인할 수 있는 도구</strong>입니다.
          이메일은 <strong>제목·첫 문단 150자 이내</strong>로 핵심을 전달하는 것이 열람률을 높이고, 슬랙/팀즈는 스크롤 없이 읽을 수 있는 <strong>100자 내외</strong>가 이상적입니다.
          SMS는 국제 규격상 한글 같은 유니코드 문자가 <strong>한 건에 70자(영문 GSM 문자는 160자)</strong>까지 들어가고, 국내 문자 서비스는 보통 바이트 기준으로 단문과 장문(LMS)을 나누기 때문에 길이 파악이 중요합니다.
          카카오톡 메시지는 <strong>200자 이내</strong>가 가독성이 좋습니다.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">사용 방법</h2>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li>상단 버튼에서 보낼 채널(<strong>이메일·슬랙/팀즈·SMS·카카오톡</strong>)을 고릅니다. 채널마다 적정·최대 기준이 다르게 적용됩니다.</li>
          <li>입력창에 메시지를 붙여넣거나 직접 작성합니다. 입력과 동시에 결과가 바뀝니다.</li>
          <li>상단의 판정(짧음·적정·약간 김·너무 김)과 &quot;현재 글자수 / 최대 글자수&quot; 표시를 확인합니다.</li>
          <li>프로그레스 바에서 연한 초록 구간이 적정 범위입니다. 막대가 그 구간을 넘어 주황·빨강으로 바뀌면 문장을 줄일 차례입니다.</li>
          <li>아래쪽의 글자·단어·줄 수를 보고 문단이 너무 길거나 줄바꿈이 과한지 함께 점검합니다.</li>
        </ol>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">채널별 판정 기준</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          판정은 글자수만으로 계산합니다. 적정 기준의 30% 미만이면 &quot;짧음&quot;, 적정 기준 이하면 &quot;적정&quot;, 최대 기준 이하면 &quot;약간 김&quot;, 그보다 많으면 &quot;너무 김&quot;으로 표시됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">채널</th>
                <th className="text-left py-2 px-2">짧음</th>
                <th className="text-left py-2 px-2">적정</th>
                <th className="text-left py-2 px-2">약간 김</th>
                <th className="text-left py-2 px-2">너무 김</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">이메일</td><td>45자 미만</td><td>150자 이하</td><td>500자 이하</td><td>500자 초과</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">슬랙/팀즈</td><td>30자 미만</td><td>100자 이하</td><td>300자 이하</td><td>300자 초과</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">SMS</td><td>15자 미만</td><td>50자 이하</td><td>70자 이하</td><td>70자 초과</td></tr>
              <tr><td className="py-1.5 px-2">카카오톡</td><td>30자 미만</td><td>100자 이하</td><td>200자 이하</td><td>200자 초과</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          &quot;짧음&quot;은 틀렸다는 뜻이 아닙니다. &quot;확인했습니다&quot; 같은 짧은 답장은 그대로 괜찮고, 다만 요청이나 공지인데 짧음이 뜬다면 필요한 정보(날짜, 장소, 담당자 등)가 빠지지 않았는지 한 번 더 보라는 신호로 쓰면 좋습니다.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">바이트와 글자수의 차이</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          SMS 발송 시 특히 중요한 것이 <strong>바이트(byte) 개념</strong>입니다. 국내 문자 서비스에서는 보통 <strong>한글 1자 = 2바이트</strong>, <strong>영문/숫자/공백 1자 = 1바이트</strong>로 계산합니다.
          단문 한도는 <strong>대개 90바이트(한글 약 45자)</strong>이고 일부 서비스는 80바이트를 기준으로 삼으므로, 사용하는 발송 업체의 기준을 확인하는 것이 정확합니다.
          한도를 넘으면 <strong>장문(LMS, 보통 2,000바이트)</strong>으로 전환됩니다.
          비즈니스 문자, 마케팅 메시지 작성 시 미리 체크하면 <strong>불필요한 비용 증가를 방지</strong>할 수 있습니다.
          이 도구는 바이트를 직접 계산하지 않고 글자수·단어수·줄 수를 보여주므로, 한글 위주 문구라면 글자수에 2를 곱해 대략적인 바이트를 가늠하면 됩니다.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">플랫폼별 권장 길이 정리</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          같은 문구라도 어디에 보내느냐에 따라 적정 길이가 다릅니다. 실무에서 자주 쓰는 일반적인 기준을 모았습니다(서비스·기기에 따라 다를 수 있음).
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">채널</th>
                <th className="text-left py-2 px-2">권장 길이</th>
                <th className="text-left py-2 px-2">넘으면 생기는 일</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">SMS (단문)</td><td>보통 90바이트 (한글 약 45자)</td><td>LMS로 전환되어 단가 상승</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">LMS (장문)</td><td>보통 2,000바이트</td><td>여러 건으로 나눠 보내야 함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">이메일 제목</td><td>30~50자</td><td>모바일에서 뒷부분 잘림</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">슬랙·팀즈</td><td>100자 내외</td><td>스크롤 발생, 읽힘률 저하</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">카카오톡</td><td>200자 이내</td><td>한 화면에 안 들어와 핵심이 묻힘</td></tr>
              <tr><td className="py-1.5 px-2">푸시 알림</td><td>제목 20자 / 본문 50자 내외</td><td>기기에서 말줄임 처리</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">바이트 계산 예시</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          SMS 요금은 글자수가 아니라 <strong>바이트</strong>로 결정됩니다. 한글과 영문이 섞이면 감이 잘 안 잡히니
          실제 문구로 확인해 보는 편이 정확합니다. 아래 바이트는 한글 2바이트, 그 외 1바이트로 계산한 값입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">문구</th>
                <th className="text-left py-2 px-2">글자수</th>
                <th className="text-left py-2 px-2">바이트</th>
                <th className="text-left py-2 px-2">구분 (90바이트 기준)</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">[안내] 주문이 완료되었습니다.</td><td>17자</td><td>28바이트</td><td>단문</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">한글 40자 안내문</td><td>40자</td><td>80바이트</td><td>단문 (80바이트 기준이면 경계)</td></tr>
              <tr><td className="py-1.5 px-2">한글 50자 + URL 20자</td><td>70자</td><td>120바이트</td><td>장문(LMS)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          링크를 넣으면 바이트가 훅 늘어납니다. URL은 영문이라 1자당 1바이트지만 길이 자체가 길기 때문입니다.
          단축 URL을 쓰면 단문 안에 들어가는 경우가 많습니다. 또한 이모지는 한 개가 여러 바이트를 차지하므로
          대량 발송 문구에는 신중하게 쓰는 편이 좋습니다.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이런 상황에서 쓰면 좋아요</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li><strong>예약·배송 안내 문자</strong>: 발송 전 단문 한도 안에 들어가는지 확인해 장문 전환을 피합니다.</li>
          <li><strong>업무 메신저 공지</strong>: 슬랙/팀즈에 올릴 공지를 100자 안팎으로 다듬고, 세부 내용은 스레드나 문서 링크로 분리합니다.</li>
          <li><strong>업무 메일 첫 문단</strong>: 요청 사항과 기한을 150자 안에 먼저 적고 배경 설명은 아래로 내립니다.</li>
          <li><strong>카톡 단체방 안내</strong>: 모임 공지나 회비 안내가 200자를 넘으면 핵심만 남기고 나머지는 따로 보냅니다.</li>
        </ul>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">주의사항과 한계</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li>판정 기준은 가독성을 위한 일반적인 참고값이며, 각 플랫폼의 공식 제한이나 요금 기준이 아닙니다.</li>
          <li>공백과 줄바꿈도 1자로 셉니다. 줄 수는 줄바꿈 개수에 1을 더한 값입니다.</li>
          <li>글자수는 브라우저 문자열 길이 기준이라 일부 이모지는 2자 이상으로 집계될 수 있습니다.</li>
          <li>단어 수는 공백으로 나눈 덩어리 수라서, 띄어쓰기가 적은 한국어 문장은 단어 수가 적게 나옵니다.</li>
          <li>문자 요금과 단문 한도는 발송 업체마다 다르므로 실제 발송 전 업체 안내를 확인하세요.</li>
        </ul>
      </div>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 비용 절감 팁</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          대량 SMS 발송 전에는 반드시 한 건의 길이가 <strong>단문 한도(보통 90바이트, 한글 약 45자)</strong>를 넘는지 확인하세요. 일반적으로 <strong>단문 1건이 장문 1건보다 단가가 저렴</strong>합니다.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: 'SMS 단문과 장문의 기준은 무엇인가요?', answer: '국내 문자 서비스는 대개 90바이트(한글 약 45자)까지를 단문(SMS)으로, 이를 넘으면 장문(LMS)으로 처리합니다. 업체에 따라 80바이트를 기준으로 하기도 하며, LMS는 보통 2,000바이트(한글 약 1,000자)까지 보낼 수 있습니다.' },
          { question: '이메일 제목의 적정 길이는 어느 정도인가요?', answer: '이메일 제목은 30~50자가 무난합니다. 모바일 메일 앱은 화면 폭에 따라 앞부분만 보여주므로 핵심 키워드를 앞쪽에 배치하는 것이 좋습니다.' },
          { question: '이모지를 넣으면 얼마나 늘어나나요?', answer: '이모지는 하나가 여러 바이트를 차지하고, 피부색이나 가족처럼 조합된 이모지는 더 커집니다. 이 도구에서도 일부 이모지는 2자 이상으로 집계되니 단문 경계 근처라면 빼는 편이 안전합니다.' },
          { question: '채널 기준을 직접 바꿀 수 있나요?', answer: '현재는 이메일, 슬랙/팀즈, SMS, 카카오톡 네 가지 고정 기준만 제공합니다. 다른 채널에 쓰려면 가장 비슷한 기준을 고른 뒤 아래 글자수 숫자를 직접 참고하세요.' },
          { question: '입력한 메시지가 서버로 전송되나요?', answer: '아니요. 글자수·단어수·줄 수 계산은 브라우저 안에서만 처리되며 입력 내용이 서버로 전송되거나 저장되지 않습니다. 발송 전 고객 안내 문구도 안심하고 확인할 수 있습니다.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/" className="text-blue-600 hover:underline">← 홈으로</a>
        <a href="/tools/character-counter" className="text-blue-600 hover:underline">글자수 세기 →</a>
      </div>
    </section>
  );
}
