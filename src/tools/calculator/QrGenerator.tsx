'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

type QrMode = 'text' | 'wifi' | 'vcard';

interface WifiData {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

interface VcardData {
  name: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  url: string;
}

export function QrGenerator() {
  const [mode, setMode] = useState<QrMode>('text');
  const [textInput, setTextInput] = useState('');
  const [wifiData, setWifiData] = useState<WifiData>({
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  });
  const [vcardData, setVcardData] = useState<VcardData>({
    name: '',
    phone: '',
    email: '',
    company: '',
    title: '',
    url: '',
  });
  const [size, setSize] = useState('200');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // QR 데이터 생성
  const getQrData = (): string => {
    switch (mode) {
      case 'text':
        return textInput;
      case 'wifi':
        if (!wifiData.ssid) return '';
        // WIFI QR 스펙: \ ; , : " 는 백슬래시로 이스케이프 (백슬래시 먼저)
        const escapeWifi = (s: string) =>
          s.replace(/\\/g, '\\\\').replace(/([;,:"])/g, '\\$1');
        const hidden = wifiData.hidden ? 'H:true;' : '';
        const pass = wifiData.encryption === 'nopass' ? '' : `P:${escapeWifi(wifiData.password)};`;
        return `WIFI:T:${wifiData.encryption};S:${escapeWifi(wifiData.ssid)};${pass}${hidden};`;
      case 'vcard':
        if (!vcardData.name) return '';
        let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
        vcard += `FN:${vcardData.name}\n`;
        if (vcardData.phone) vcard += `TEL:${vcardData.phone}\n`;
        if (vcardData.email) vcard += `EMAIL:${vcardData.email}\n`;
        if (vcardData.company) vcard += `ORG:${vcardData.company}\n`;
        if (vcardData.title) vcard += `TITLE:${vcardData.title}\n`;
        if (vcardData.url) vcard += `URL:${vcardData.url}\n`;
        vcard += 'END:VCARD';
        return vcard;
      default:
        return '';
    }
  };

  const qrData = getQrData();

  useEffect(() => {
    if (!qrData) {
      setQrDataUrl('');
      return;
    }

    generateQR(qrData, parseInt(size));
  }, [qrData, size, fgColor, bgColor]);

  const generateQR = (text: string, qrSize: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fg = fgColor.replace('#', '');
    const bg = bgColor.replace('#', '');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = qrSize;
      canvas.height = qrSize;
      ctx.drawImage(img, 0, 0, qrSize, qrSize);
      setQrDataUrl(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      setQrDataUrl('');
    };
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(text)}&color=${fg}&bgcolor=${bg}`;
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = qrDataUrl;
    link.click();
  };

  const modeLabels: Record<QrMode, string> = {
    text: '텍스트/URL',
    wifi: 'Wi-Fi',
    vcard: '연락처',
  };

  return (
    <div className="space-y-4">
      {/* 모드 선택 탭 */}
      <Card variant="bordered" className="p-2">
        <div className="flex gap-1">
          {(['text', 'wifi', 'vcard'] as QrMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {modeLabels[m]}
            </button>
          ))}
        </div>
      </Card>

      {/* 모드별 입력 */}
      <Card variant="bordered" className="p-4">
        {mode === 'text' && (
          <Textarea
            label="QR코드에 담을 내용"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="URL, 텍스트, 전화번호 등을 입력하세요..."
            rows={4}
          />
        )}

        {mode === 'wifi' && (
          <div className="space-y-3">
            <Input
              label="네트워크 이름 (SSID)"
              value={wifiData.ssid}
              onChange={(e) => setWifiData({ ...wifiData, ssid: e.target.value })}
              placeholder="Wi-Fi 이름"
            />
            <Input
              label="비밀번호"
              type="password"
              value={wifiData.password}
              onChange={(e) => setWifiData({ ...wifiData, password: e.target.value })}
              placeholder="Wi-Fi 비밀번호"
            />
            <Select
              label="암호화 방식"
              value={wifiData.encryption}
              onChange={(e) => setWifiData({ ...wifiData, encryption: e.target.value as 'WPA' | 'WEP' | 'nopass' })}
              options={[
                { value: 'WPA', label: 'WPA/WPA2/WPA3' },
                { value: 'WEP', label: 'WEP' },
                { value: 'nopass', label: '암호 없음' },
              ]}
            />
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                checked={wifiData.hidden}
                onChange={(e) => setWifiData({ ...wifiData, hidden: e.target.checked })}
                className="rounded"
              />
              숨겨진 네트워크
            </label>
          </div>
        )}

        {mode === 'vcard' && (
          <div className="space-y-3">
            <Input
              label="이름 *"
              value={vcardData.name}
              onChange={(e) => setVcardData({ ...vcardData, name: e.target.value })}
              placeholder="홍길동"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="전화번호"
                value={vcardData.phone}
                onChange={(e) => setVcardData({ ...vcardData, phone: e.target.value })}
                placeholder="010-1234-5678"
              />
              <Input
                label="이메일"
                type="email"
                value={vcardData.email}
                onChange={(e) => setVcardData({ ...vcardData, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="회사"
                value={vcardData.company}
                onChange={(e) => setVcardData({ ...vcardData, company: e.target.value })}
                placeholder="회사명"
              />
              <Input
                label="직함"
                value={vcardData.title}
                onChange={(e) => setVcardData({ ...vcardData, title: e.target.value })}
                placeholder="직책/직함"
              />
            </div>
            <Input
              label="웹사이트"
              value={vcardData.url}
              onChange={(e) => setVcardData({ ...vcardData, url: e.target.value })}
              placeholder="https://example.com"
            />
          </div>
        )}
      </Card>

      {/* 옵션 */}
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-36">
            <Select
              label="크기"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              options={[
                { value: '150', label: '150 x 150' },
                { value: '200', label: '200 x 200' },
                { value: '300', label: '300 x 300' },
                { value: '400', label: '400 x 400' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              전경색
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              배경색
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setFgColor('#000000');
              setBgColor('#ffffff');
            }}
          >
            색상 초기화
          </Button>
        </div>
      </Card>

      {/* QR 코드 결과 */}
      {qrDataUrl && (
        <Card variant="bordered" className="p-6">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: bgColor }}>
              <img
                src={qrDataUrl}
                alt="생성된 QR 코드"
                width={parseInt(size)}
                height={parseInt(size)}
              />
            </div>
            <Button variant="primary" onClick={handleDownload}>
              PNG로 다운로드
            </Button>
          </div>
        </Card>
      )}

      {/* 숨겨진 캔버스 */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 도움말 */}
      <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
        <p>• <strong>텍스트/URL</strong>: URL, 텍스트, 전화번호 등을 QR코드로 변환</p>
        <p>• <strong>Wi-Fi</strong>: 스캔만으로 Wi-Fi에 자동 접속 가능</p>
        <p>• <strong>연락처</strong>: 스캔하면 연락처를 바로 저장 가능</p>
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
          📱 QR코드 생성기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">QR코드 생성기는 URL·텍스트·Wi-Fi·연락처를 스마트폰으로 스캔 가능한 QR코드로 변환하는 도구입니다.</strong>{' '}
          <strong>명함, 포스터, 제품 패키지, 매장 안내</strong> 등 다양한 용도로 활용할 수 있습니다.
          <strong>전경색과 배경색</strong>을 자유롭게 설정하고 원하는 크기로 <strong>PNG 이미지</strong>를 다운로드하세요.
          <strong>Wi-Fi QR코드</strong>는 스캔만으로 자동 접속이 가능해 게스트 와이파이 공유에 편리합니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">전경색과 배경색은 <strong>대비가 충분</strong>해야 스캔이 잘 됩니다. 어두운색 배경 위 밝은색 QR은 인식이 어려울 수 있어요.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 QR코드 모드별 활용
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">모드</th>
                <th className="text-left py-2 px-2">담을 정보</th>
                <th className="text-left py-2 px-2">활용 예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">텍스트/URL</td><td>웹사이트, 문자열, 전화번호</td><td>홈페이지 링크, 할인쿠폰 코드</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Wi-Fi</td><td>SSID, 비밀번호, 암호화</td><td>카페/매장 와이파이 안내</td></tr>
              <tr><td className="py-2 px-2 font-medium">연락처 (vCard)</td><td>이름, 전화, 이메일, 회사</td><td>명함 대체, 행사 명찰</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법 (단계별)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>모드 선택</strong>: 상단 탭에서 텍스트/URL, Wi-Fi, 연락처 중 하나를 고릅니다.</li>
          <li><strong>내용 입력</strong>: 텍스트/URL은 내용을 그대로 입력하고, Wi-Fi는 네트워크 이름(SSID)·비밀번호·암호화 방식을, 연락처는 이름(필수)과 전화번호·이메일·회사·직함·웹사이트를 채웁니다.</li>
          <li><strong>크기 선택</strong>: 150, 200, 300, 400px 중에서 고릅니다. 인쇄할 계획이라면 큰 크기가 유리합니다.</li>
          <li><strong>색상 조정</strong>: 전경색(점 색)과 배경색을 바꿀 수 있고, &apos;색상 초기화&apos; 버튼으로 검정/흰색 기본값으로 되돌릴 수 있습니다.</li>
          <li><strong>확인 후 다운로드</strong>: 입력과 동시에 미리보기가 갱신되니, 휴대폰 카메라로 화면을 직접 찍어 확인한 뒤 &apos;PNG로 다운로드&apos;를 누릅니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 QR코드는 어떻게 읽히나요?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          QR코드(Quick Response Code)는 정사각형 칸(모듈)의 흑백 배열로 데이터를 표현하는 2차원 바코드입니다.
          세 모서리에 있는 큰 사각형(위치 검출 패턴) 덕분에 카메라가 어느 방향에서 찍어도 코드의 위치와 기울기를 파악할 수 있습니다.
          담는 내용이 많아질수록 모듈 수가 늘어나 무늬가 촘촘해지고, 같은 인쇄 크기에서는 칸 하나하나가 작아져 인식이 어려워집니다.
          일반적인 규격 기준으로 숫자는 최대 7,089자, 바이트 데이터는 최대 2,953바이트까지 담을 수 있지만, 실제로는 짧을수록 훨씬 잘 읽힙니다.
        </p>
        <p className="text-sm leading-relaxed mb-3">
          QR코드에는 일부가 가려지거나 손상돼도 복원할 수 있는 <strong>오류 정정</strong> 기능이 들어 있으며, 표준에서는 네 가지 수준을 정의합니다.
          (이 도구에는 오류 정정 수준을 고르는 옵션은 없으며, 아래 표는 일반적인 개념 설명입니다.)
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">수준</th>
                <th className="text-left py-2 px-2">복원 가능 비율(대략)</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">L</td><td className="py-2 px-2">약 7%</td><td className="py-2 px-2">데이터를 가장 많이 담을 수 있음</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">M</td><td className="py-2 px-2">약 15%</td><td className="py-2 px-2">일반 용도에서 많이 쓰는 균형형</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Q</td><td className="py-2 px-2">약 25%</td><td className="py-2 px-2">오염·마모 가능성이 있는 환경</td></tr>
              <tr><td className="py-2 px-2 font-medium">H</td><td className="py-2 px-2">약 30%</td><td className="py-2 px-2">복원력은 높지만 무늬가 더 촘촘해짐</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ 정적 QR코드 vs 동적 QR코드
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구가 만드는 QR코드는 입력한 내용이 이미지 안에 그대로 들어가는 <strong>정적 QR코드</strong>입니다.
          유료 QR 서비스에서 흔히 말하는 동적 QR코드와는 동작 방식이 다릅니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구분</th>
                <th className="text-left py-2 px-2">정적 QR (이 도구)</th>
                <th className="text-left py-2 px-2">동적 QR</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">데이터 위치</td><td className="py-2 px-2">QR 이미지 안에 직접 저장</td><td className="py-2 px-2">서비스의 중간 주소를 거쳐 이동</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">내용 수정</td><td className="py-2 px-2">불가 (새로 만들어야 함)</td><td className="py-2 px-2">이동할 주소를 나중에 변경 가능</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">스캔 통계</td><td className="py-2 px-2">제공되지 않음</td><td className="py-2 px-2">서비스에 따라 제공</td></tr>
              <tr><td className="py-2 px-2 font-medium">서비스 의존성</td><td className="py-2 px-2">없음, 한 번 만들면 계속 동작</td><td className="py-2 px-2">서비스가 종료되면 작동하지 않을 수 있음</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 QR코드 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>적절한 크기</strong>: 인쇄용은 300x300 이상 권장, 작은 크기는 인식 오류 가능</li>
          <li><strong>대비 유지</strong>: 전경색과 배경색의 명암 차이가 커야 인식률 향상</li>
          <li><strong>테스트 필수</strong>: 인쇄 전 여러 스마트폰으로 스캔 테스트 권장</li>
          <li><strong>URL 단축</strong>: 긴 URL은 QR 복잡도 증가, 단축 URL 사용 고려</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏆 QR코드 활용 사례 10가지
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>명함</strong>: vCard QR코드로 연락처 저장을 원터치로, 종이 명함 없이도 네트워킹</li>
          <li><strong>와이파이 공유</strong>: 카페·숙소에서 비밀번호 안내 대신 스캔 한 번으로 접속</li>
          <li><strong>메뉴판</strong>: 식당 테이블에 QR 부착, 비대면 주문 및 메뉴 확인</li>
          <li><strong>출석 체크</strong>: 강의실·행사장에서 QR 스캔으로 실시간 출석 관리</li>
          <li><strong>모바일 결제</strong>: 간편결제 QR코드로 현금 없이 매장·자판기 결제</li>
          <li><strong>이벤트·프로모션</strong>: 전단지·포스터에 이벤트 페이지 QR 삽입, 참여율 측정 가능</li>
          <li><strong>제품 패키지</strong>: 사용 설명서·성분 정보·리뷰 페이지로 바로 연결</li>
          <li><strong>부동산</strong>: 매물 안내판에 QR 부착, 상세 정보·사진·연락처 제공</li>
          <li><strong>이력서·포트폴리오</strong>: 인쇄 이력서에 QR 추가, 온라인 포트폴리오 즉시 연결</li>
          <li><strong>교육 자료</strong>: 교재·워크시트에 QR 삽입, 동영상 강의·참고자료 바로 접근</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 QR코드 인식 잘 되는 크기/색상 가이드
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          QR코드를 만들었는데 잘 안 읽힌다면 크기, 여백, 색상 문제일 가능성이 높습니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>최소 크기</strong>: 인쇄물은 2cm × 2cm 이상, 현수막·간판은 스캔 거리에 비례 (1m 거리당 약 10cm)</li>
          <li><strong>여백(Quiet Zone)</strong>: QR코드 테두리에 셀 4개 이상의 흰색 여백 확보 필수</li>
          <li><strong>색상 대비</strong>: 전경과 배경의 명도 차이가 클수록 인식률 상승, 최소 40% 이상 대비 유지</li>
          <li><strong>권장 색상</strong>: 검정 전경 + 흰색 배경이 가장 안정적, 어두운 남색·진녹색도 가능</li>
          <li><strong>피해야 할 색상</strong>: 노란색·연한 파스텔 전경, 명도가 비슷한 빨강+녹색 조합</li>
          <li><strong>인쇄 해상도</strong>: 최소 300dpi 권장, 72dpi 웹 이미지를 그대로 인쇄하면 흐릿해짐</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>외부 API 사용</strong>: QR 이미지는 외부 QR 생성 API(api.qrserver.com)에 입력 내용을 보내 받아온 뒤 브라우저에서 PNG로 변환합니다. 공유하면 안 되는 비밀번호나 민감한 정보는 넣지 않는 것이 좋습니다.</li>
          <li><strong>Wi-Fi 특수문자</strong>: Wi-Fi QR은 세미콜론(;)·쉼표(,)·콜론(:)·역슬래시 같은 문자를 구분자로 사용합니다. 네트워크 이름이나 비밀번호에 이런 문자가 있으면 일부 기기에서 제대로 접속되지 않을 수 있으니 꼭 스캔 테스트를 해 보세요.</li>
          <li><strong>연락처 필드</strong>: 연락처 QR은 vCard 3.0 형식으로 이름·전화·이메일·회사·직함·웹사이트만 담습니다. 주소, 사진 등은 포함되지 않습니다.</li>
          <li><strong>출력 형식과 크기</strong>: 다운로드는 PNG 한 가지이며 최대 400×400px입니다. 대형 현수막처럼 아주 크게 인쇄해야 한다면 확대 시 흐려질 수 있습니다.</li>
          <li><strong>수정 불가</strong>: 이미 인쇄한 QR코드는 내용을 바꿀 수 없으므로, 오타나 링크 주소를 대량 인쇄 전에 반드시 확인하세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'Wi-Fi QR코드가 작동하지 않아요',
            answer: 'SSID(네트워크 이름)와 비밀번호가 정확한지 확인하세요. 숨겨진 네트워크는 "숨겨진 네트워크" 옵션을 체크해야 합니다. 일부 구형 기기는 WPA3를 지원하지 않을 수 있습니다.',
          },
          {
            question: 'QR코드 색상을 바꿔도 되나요?',
            answer: '네, 하지만 전경색과 배경색의 대비가 충분해야 합니다. 어두운 전경 + 밝은 배경 조합이 가장 안정적입니다. 밝은 전경색은 인식률이 떨어질 수 있습니다.',
          },
          {
            question: '생성된 QR코드는 어디에 저장되나요?',
            answer: '이 사이트에는 따로 저장되지 않습니다. 이미지는 외부 QR 생성 API에서 받아와 브라우저에서 PNG로 변환되며, 다운로드 버튼으로 저장해야 합니다. 페이지를 닫으면 다시 만들어야 합니다.',
          },
          {
            question: 'QR코드에 유효기간이 있나요?',
            answer: '이 도구로 만든 정적 QR코드 자체에는 유효기간이 없습니다. 다만 QR에 담은 웹페이지 주소가 삭제되거나 바뀌면 스캔해도 해당 페이지가 열리지 않으니, 오래 쓸 인쇄물에는 유지될 주소를 넣는 것이 좋습니다.',
          },
          {
            question: '별도 앱 없이 스캔할 수 있나요?',
            answer: '최근 iPhone과 대부분의 Android 휴대폰은 기본 카메라 앱으로 QR코드를 인식합니다. 인식이 안 되는 구형 기기라면 QR 스캐너 앱이나 메신저·포털 앱의 스캔 기능을 이용하면 됩니다.',
          },
        ]}
      />
    </div>
  );
}
