'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { encodeShareData, decodeShareData } from '@/lib/utils/share-encoding';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type DiagramTemplate = {
  name: string;
  code: string;
};

const TEMPLATES: DiagramTemplate[] = [
  {
    name: '플로우차트',
    code: `graph TD
    A[시작] --> B{조건 확인}
    B -->|Yes| C[작업 실행]
    B -->|No| D[종료]
    C --> E[결과 저장]
    E --> D`,
  },
  {
    name: '시퀀스 다이어그램',
    code: `sequenceDiagram
    participant U as 사용자
    participant S as 서버
    participant DB as 데이터베이스
    U->>S: 로그인 요청
    S->>DB: 사용자 조회
    DB-->>S: 사용자 정보
    S-->>U: 로그인 성공`,
  },
  {
    name: '클래스 다이어그램',
    code: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +String breed
        +fetch()
    }
    class Cat {
        +String color
        +purr()
    }
    Animal <|-- Dog
    Animal <|-- Cat`,
  },
  {
    name: '상태 다이어그램',
    code: `stateDiagram-v2
    [*] --> 대기
    대기 --> 처리중: 요청 수신
    처리중 --> 완료: 성공
    처리중 --> 오류: 실패
    오류 --> 대기: 재시도
    완료 --> [*]`,
  },
  {
    name: 'ER 다이어그램',
    code: `erDiagram
    USER ||--o{ ORDER : places
    USER {
        int id PK
        string name
        string email
    }
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER {
        int id PK
        date created_at
        string status
    }
    ORDER_ITEM {
        int id PK
        int quantity
        float price
    }
    PRODUCT ||--o{ ORDER_ITEM : "included in"
    PRODUCT {
        int id PK
        string name
        float price
    }`,
  },
  {
    name: '간트 차트',
    code: `gantt
    title 프로젝트 일정
    dateFormat YYYY-MM-DD
    section 기획
        요구사항 분석    :a1, 2024-01-01, 7d
        UI 설계          :a2, after a1, 5d
    section 개발
        프론트엔드       :b1, after a2, 14d
        백엔드           :b2, after a2, 14d
    section 테스트
        QA 테스트        :c1, after b1, 7d
        버그 수정        :c2, after c1, 5d`,
  },
  {
    name: '파이 차트',
    code: `pie title 브라우저 점유율
    "Chrome" : 65
    "Safari" : 19
    "Firefox" : 4
    "Edge" : 4
    "기타" : 8`,
  },
  {
    name: '마인드맵',
    code: `mindmap
  root((프로젝트))
    기획
      요구사항 분석
      일정 수립
    디자인
      UI/UX
      프로토타입
    개발
      프론트엔드
      백엔드
      데이터베이스
    배포
      CI/CD
      모니터링`,
  },
  {
    name: 'Git 그래프',
    code: `gitGraph
    commit
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout main
    merge feature
    commit
    branch hotfix
    checkout hotfix
    commit
    checkout main
    merge hotfix`,
  },
];

type MermaidTheme = 'default' | 'dark' | 'forest' | 'neutral';

const THEME_OPTIONS: { value: MermaidTheme; label: string }[] = [
  { value: 'default', label: '기본' },
  { value: 'dark', label: '다크' },
  { value: 'forest', label: '포레스트' },
  { value: 'neutral', label: '뉴트럴' },
];

const STORAGE_KEY = 'mermaid-diagram-code';
const DEFAULT_CODE = TEMPLATES[0].code;

export function MermaidDiagram() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [error, setError] = useState<string | null>(null);
  const [svgOutput, setSvgOutput] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [theme, setTheme] = useState<MermaidTheme>('default');
  const [shareUrl, setShareUrl] = useState('');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0 });
  const panOriginRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const mermaidRef = useRef<typeof import('mermaid') | null>(null);
  const renderIdRef = useRef(0);

  // 다크모드 감지 + 테마 자동 연동
  useEffect(() => {
    const checkDark = () => {
      const dark = document.documentElement.classList.contains('dark');
      setIsDarkMode(dark);
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // localStorage에서 코드 복원 / URL 공유 데이터 복원
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#code=')) {
      try {
        let decoded: string;
        try {
          decoded = decodeShareData<string>(hash.slice(6));
        } catch {
          decoded = decodeURIComponent(atob(hash.slice(6)));
        }
        setCode(decoded);
        window.history.replaceState(null, '', window.location.pathname);
        return;
      } catch {
        // ignore
      }
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setCode(saved);
    }
  }, []);

  // localStorage에 코드 저장
  useEffect(() => {
    if (typeof window !== 'undefined' && code.trim()) {
      localStorage.setItem(STORAGE_KEY, code);
    }
  }, [code]);

  // Mermaid 초기화
  const initMermaid = useCallback(async () => {
    if (!mermaidRef.current) {
      const mermaid = await import('mermaid');
      mermaidRef.current = mermaid;
    }
    const resolvedTheme: MermaidTheme = theme === 'default' && isDarkMode ? 'dark' : theme;
    mermaidRef.current.default.initialize({
      startOnLoad: false,
      theme: resolvedTheme,
      securityLevel: 'loose',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    });
  }, [isDarkMode, theme]);

  // 렌더링
  const renderDiagram = useCallback(async () => {
    if (!code.trim()) {
      setSvgOutput('');
      setError(null);
      return;
    }

    try {
      await initMermaid();
      const mermaid = mermaidRef.current;
      if (!mermaid) return;

      renderIdRef.current += 1;
      const id = `mermaid-${renderIdRef.current}`;

      const { svg } = await mermaid.default.render(id, code.trim());
      setSvgOutput(svg);
      setError(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg.replace(/\n/g, ' ').slice(0, 200));
      setSvgOutput('');
      // mermaid가 에러 시 body에 삽입하는 임시 SVG 요소 정리
      document.querySelectorAll('[id^="dmermaid-"]').forEach((el) => el.remove());
      document.querySelectorAll('.error-icon, .error-text').forEach((el) => el.remove());
    }
  }, [code, initMermaid]);

  // 디바운스 렌더링
  useEffect(() => {
    const timer = setTimeout(() => {
      renderDiagram();
    }, 500);
    return () => clearTimeout(timer);
  }, [renderDiagram]);

  // 언마운트 시 mermaid가 body에 남긴 잔여 요소 정리
  useEffect(() => {
    return () => {
      document.querySelectorAll('[id^="dmermaid-"], [id^="mermaid-"]').forEach((el) => {
        if (!el.closest('[data-mermaid-container]')) el.remove();
      });
      document.querySelectorAll('.error-icon, .error-text').forEach((el) => el.remove());
    };
  }, []);

  // SVG 다운로드
  const downloadSvg = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mermaid-diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  // PNG 다운로드
  const downloadPng = () => {
    if (!svgOutput) return;
    const svgEl = containerRef.current?.querySelector('svg');
    if (!svgEl) return;

    const svgClone = svgEl.cloneNode(true) as SVGSVGElement;

    // viewBox에서 크기 추출
    const viewBox = svgClone.viewBox.baseVal;
    let svgWidth: number = viewBox.width || 0;
    let svgHeight: number = viewBox.height || 0;

    // viewBox가 없으면 attribute에서 추출
    if (!svgWidth) {
      const wAttr: string = svgEl.getAttribute('width') || '0';
      svgWidth = parseFloat(wAttr);
    }
    if (!svgHeight) {
      const hAttr: string = svgEl.getAttribute('height') || '0';
      svgHeight = parseFloat(hAttr);
    }

    // fallback: 렌더된 크기에서 추출
    if (!svgWidth || !svgHeight) {
      const bbox: DOMRect = svgEl.getBoundingClientRect();
      svgWidth = bbox.width / zoom;
      svgHeight = bbox.height / zoom;
    }

    // canvas 최대 크기 제한 (Safari: 16384px, Chrome: 32768px)
    const MAX_CANVAS_SIZE = 16000;
    let scale = 4;
    while (svgWidth * scale > MAX_CANVAS_SIZE || svgHeight * scale > MAX_CANVAS_SIZE) {
      scale -= 0.5;
      if (scale < 1) { scale = 1; break; }
    }
    const canvas: HTMLCanvasElement = document.createElement('canvas');
    canvas.width = Math.ceil(svgWidth * scale);
    canvas.height = Math.ceil(svgHeight * scale);
    const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
    if (!ctx) return;

    // SVG에 명시적 크기 + viewBox 설정
    svgClone.setAttribute('width', String(svgWidth));
    svgClone.setAttribute('height', String(svgHeight));
    if (!viewBox.width) {
      svgClone.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
    }

    // 외부 폰트를 인라인으로 (브라우저 보안 제한 대응)
    const styleEl: SVGStyleElement = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleEl.textContent = `* { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }`;
    svgClone.insertBefore(styleEl, svgClone.firstChild);

    const svgData: string = new XMLSerializer().serializeToString(svgClone);
    const dataUrl: string = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);

    const img: HTMLImageElement = new Image();
    img.onload = () => {
      ctx.fillStyle = isDarkMode ? '#1a1a2e' : '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl: string = canvas.toDataURL('image/png');
      const a: HTMLAnchorElement = document.createElement('a');
      a.href = pngUrl;
      a.download = 'mermaid-diagram.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    img.onerror = () => {
      console.error('PNG 변환 실패 - SVG를 이미지로 변환할 수 없습니다');
    };
    img.src = dataUrl;
  };

  // 줌 컨트롤
  const zoomIn = () => setZoom((z: number) => Math.min(z + 0.25, 10));
  const zoomOut = () => setZoom((z: number) => Math.max(z - 0.25, 0.1));
  const zoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // 마우스 휠 줌
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        setZoom((z: number) => {
          const delta = e.deltaY > 0 ? -0.1 : 0.1;
          return Math.min(Math.max(z + delta, 0.1), 10);
        });
      }
    };
    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  // Shift+마우스 드래그 패닝
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (e.shiftKey) {
        e.preventDefault();
        isPanningRef.current = true;
        panStartRef.current = { x: e.clientX, y: e.clientY };
        panOriginRef.current = { ...pan };
        container.style.cursor = 'grabbing';
      }
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!isPanningRef.current) return;
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan({ x: panOriginRef.current.x + dx, y: panOriginRef.current.y + dy });
    };
    const handleMouseUp = () => {
      if (isPanningRef.current) {
        isPanningRef.current = false;
        container.style.cursor = '';
      }
    };
    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [pan]);

  // 템플릿 적용
  const applyTemplate = (template: DiagramTemplate) => {
    setCode(template.code);
  };

  // 공유 URL 생성
  const generateShareUrl = () => {
    if (!code.trim()) return;
    const encoded = encodeShareData(code);
    const url = `${window.location.origin}${window.location.pathname}#code=${encoded}`;
    setShareUrl(url);
    navigator.clipboard.writeText(url).catch(() => {});
  };

  return (
    <div className="space-y-4">
      {/* 템플릿 + 테마 선택 */}
      <Card variant="bordered" className="p-4 space-y-3">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            템플릿
          </p>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => applyTemplate(t)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors
                  bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                  hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400"
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">테마</span>
            <div className="flex gap-1">
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTheme(t.value)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors
                    ${theme === t.value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={generateShareUrl}>
            {shareUrl ? '복사됨!' : '공유 링크'}
          </Button>
        </div>
      </Card>

      {/* 에디터 + 미리보기 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 코드 입력 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Mermaid 코드
            </label>
            <CopyButton text={code} />
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full h-[700px] px-4 py-3 font-mono text-sm rounded-lg border resize-none
              bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            placeholder="여기에 Mermaid 코드를 입력하세요..."
          />
        </div>

        {/* 미리보기 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              미리보기
            </label>
            <div className="flex items-center gap-2">
              {svgOutput && (
                <>
                  <div className="flex items-center gap-1 mr-2">
                    <button
                      type="button"
                      onClick={zoomOut}
                      className="w-7 h-7 flex items-center justify-center rounded text-sm font-bold
                        bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                        hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      title="축소"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={zoomReset}
                      className="px-2 h-7 flex items-center justify-center rounded text-xs font-medium
                        bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                        hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors min-w-[3rem]"
                      title="초기화"
                    >
                      {Math.round(zoom * 100)}%
                    </button>
                    <button
                      type="button"
                      onClick={zoomIn}
                      className="w-7 h-7 flex items-center justify-center rounded text-sm font-bold
                        bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                        hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      title="확대"
                    >
                      +
                    </button>
                  </div>
                  <Button variant="secondary" size="sm" onClick={downloadSvg}>
                    SVG
                  </Button>
                  <Button variant="secondary" size="sm" onClick={downloadPng}>
                    PNG
                  </Button>
                </>
              )}
            </div>
          </div>
          <div
            ref={containerRef}
            data-mermaid-container
            className="w-full h-[700px] rounded-lg border overflow-auto
              bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600
              flex items-start p-4"
            style={{ justifyContent: zoom > 1 ? 'flex-start' : 'center' }}
          >
            {error ? (
              <div className="text-center space-y-2 max-w-md mt-auto mb-auto">
                <p className="text-red-500 text-sm font-medium">구문 오류</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 break-words">{error}</p>
              </div>
            ) : svgOutput ? (
              <div
                className="mermaid-output [&>svg]:max-w-none [&>svg]:h-auto [&>svg]:block"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'top left',
                  minWidth: zoom > 1 ? `${zoom * 100}%` : undefined,
                  minHeight: zoom > 1 ? `${zoom * 100}%` : undefined,
                }}
                dangerouslySetInnerHTML={{ __html: svgOutput }}
              />
            ) : (
              <p className="text-gray-400 text-sm mt-auto mb-auto">코드를 입력하면 다이어그램이 표시됩니다</p>
            )}
          </div>
        </div>
      </div>

      {/* 문법 가이드 */}
      <Card variant="bordered" className="p-4">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          자주 쓰는 문법
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">플로우차트</p>
            <code className="text-xs text-gray-500">graph TD / graph LR</code>
            <p className="text-xs text-gray-400 mt-1">TD=위→아래, LR=왼→오른</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">노드 모양</p>
            <code className="text-xs text-gray-500">[사각] (둥근) &#123;&#123;마름모&#125;&#125;</code>
            <p className="text-xs text-gray-400 mt-1">괄호 종류로 모양 결정</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">화살표</p>
            <code className="text-xs text-gray-500">--&gt; / ---&gt; / -..-&gt;</code>
            <p className="text-xs text-gray-400 mt-1">실선 / 긴선 / 점선</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">시퀀스</p>
            <code className="text-xs text-gray-500">A-&gt;&gt;B: 메시지</code>
            <p className="text-xs text-gray-400 mt-1">실선 화살표 메시지</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">라벨</p>
            <code className="text-xs text-gray-500">A --&gt;|텍스트| B</code>
            <p className="text-xs text-gray-400 mt-1">화살표에 텍스트 추가</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">서브그래프</p>
            <code className="text-xs text-gray-500">subgraph 제목 ... end</code>
            <p className="text-xs text-gray-400 mt-1">노드 그룹 묶기</p>
          </div>
        </div>
      </Card>

      {/* 안내 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 코드 입력 시 0.5초 후 자동으로 미리보기가 갱신됩니다</p>
        <p>• SVG는 벡터 형식(확대해도 선명), PNG는 2배 해상도로 내보냅니다</p>
        <p>• 다크모드에서는 다이어그램도 어두운 테마로 표시됩니다</p>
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
          📊 머메이드 다이어그램이란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">텍스트만으로 다이어그램과 차트를 그리는 오픈소스 도구입니다.</strong>{' '}
          그래픽 편집기 없이 <strong>플로우차트, 시퀀스, ER, 간트, 파이 차트, 마인드맵</strong> 등 9종 이상을 만들 수 있습니다.
          <strong>GitHub·Notion·GitLab</strong>에서 기본 지원하여 개발 문서·기술 블로그에서 표준처럼 쓰입니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          이 페이지는 Mermaid 코드를 입력하면 바로 옆 미리보기 창에 다이어그램을 그려 주는 온라인 에디터입니다.
          별도 프로그램 설치나 회원가입 없이 브라우저에서 바로 작성하고, 완성된 결과를 SVG 또는 PNG 파일로 내려받을 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          텍스트로 그리는 다이어그램, 무엇이 다른가요?
        </h2>
        <p className="text-sm leading-relaxed">
          일반적인 그림 도구는 상자를 놓고 선을 직접 이어 붙이는 방식이라, 단계 하나를 끼워 넣으면 주변 도형을 전부 다시 배치해야 합니다.
          Mermaid는 반대로 <strong>&quot;무엇이 무엇과 연결되는지&quot;만 텍스트로 적고, 배치와 선 그리기는 렌더러가 자동으로 처리</strong>합니다.
          예를 들어 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'A --> B'}</code> 한 줄이면 A에서 B로 가는 화살표가 생기고,
          중간에 단계를 추가해도 레이아웃이 알아서 다시 계산됩니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          다이어그램이 코드이기 때문에 Git으로 버전 관리를 할 수 있고, 변경 내역도 일반 코드처럼 줄 단위 diff로 확인할 수 있습니다.
          문서와 다이어그램이 같은 저장소에 함께 있으니 &quot;그림은 옛날 버전인데 설명만 바뀐&quot; 상황을 줄이기 쉽습니다.
          대신 도형 위치를 픽셀 단위로 직접 지정하는 방식은 아니므로, 디자인 시안처럼 배치가 중요한 그림에는 그래픽 도구가 더 맞습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          사용 방법
        </h2>
        <ol className="text-sm space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">템플릿 선택</strong> — 상단에서 플로우차트, 시퀀스, ER 등 원하는 종류를 누르면 예제 코드가 에디터에 채워집니다.</li>
          <li><strong className="text-gray-900 dark:text-white">코드 수정</strong> — 노드 이름과 연결을 내 상황에 맞게 바꿉니다. 입력을 멈추고 약 0.5초가 지나면 미리보기가 자동으로 갱신됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">테마 고르기</strong> — 기본·다크·포레스트·뉴트럴 중에서 고를 수 있으며, 사이트가 다크모드일 때 기본 테마는 어두운 테마로 자동 전환됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">확대·이동</strong> — 미리보기의 −/+ 버튼으로 10%~1000% 범위에서 확대·축소하고, Ctrl(Mac은 Cmd)+마우스 휠로도 조절할 수 있습니다. 큰 다이어그램은 Shift를 누른 채 드래그하면 화면을 옮길 수 있고, 배율 표시 버튼을 누르면 원래 크기로 돌아옵니다.</li>
          <li><strong className="text-gray-900 dark:text-white">내보내기·공유</strong> — SVG 또는 PNG 버튼으로 파일을 저장하고, 공유 링크 버튼으로 현재 코드가 담긴 주소를 클립보드에 복사합니다. 코드 자체는 에디터 오른쪽 위 복사 버튼으로 가져갈 수 있습니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          작성 중인 코드는 브라우저에 자동 저장되므로, 같은 브라우저로 다시 방문하면 마지막으로 작업하던 코드가 그대로 불러와집니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          지원하는 다이어그램 종류
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">종류</th>
                <th className="text-left py-2 px-3 font-semibold">키워드</th>
                <th className="text-left py-2 px-3 font-semibold">용도</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">플로우차트</td>
                <td className="py-2 px-3"><code>graph TD</code></td>
                <td className="py-2 px-3">프로세스 흐름, 의사결정 트리</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">시퀀스</td>
                <td className="py-2 px-3"><code>sequenceDiagram</code></td>
                <td className="py-2 px-3">API 호출 흐름, 시스템 간 통신</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">클래스</td>
                <td className="py-2 px-3"><code>classDiagram</code></td>
                <td className="py-2 px-3">객체 관계, 클래스 구조</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">ER</td>
                <td className="py-2 px-3"><code>erDiagram</code></td>
                <td className="py-2 px-3">데이터베이스 테이블 관계</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">간트</td>
                <td className="py-2 px-3"><code>gantt</code></td>
                <td className="py-2 px-3">프로젝트 일정 관리</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">파이 차트</td>
                <td className="py-2 px-3"><code>pie</code></td>
                <td className="py-2 px-3">비율, 점유율 시각화</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">상태</td>
                <td className="py-2 px-3"><code>stateDiagram-v2</code></td>
                <td className="py-2 px-3">상태 머신, 생명주기</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">마인드맵</td>
                <td className="py-2 px-3"><code>mindmap</code></td>
                <td className="py-2 px-3">아이디어 정리, 브레인스토밍</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Git 그래프</td>
                <td className="py-2 px-3"><code>gitGraph</code></td>
                <td className="py-2 px-3">브랜치 전략, Git 흐름</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          활용 팁
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>GitHub README</strong>에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">```mermaid</code> 코드 블록을 넣으면 자동 렌더링</li>
          <li><strong>Notion</strong>에서도 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">/mermaid</code> 블록으로 삽입 가능</li>
          <li><strong>SVG로 내보내기</strong>하면 어떤 해상도에서도 선명</li>
          <li>방향은 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">TD</code>(위→아래), <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">LR</code>(왼→오), <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">BT</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">RL</code>로 설정</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 실무 팁</p>
        <p className="text-blue-800 dark:text-blue-300">
          <strong>API 호출 흐름</strong>은 <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">sequenceDiagram</code>,
          <strong> DB 스키마</strong>는 <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">erDiagram</code>,
          <strong> 상태 머신</strong>은 <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">stateDiagram-v2</code>가 정답입니다. 한 종류로 다 그리려 하지 마세요.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          실제 활용 사례
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">회원가입·결제 흐름 정리</strong> — 기획 단계에서 분기 조건을 플로우차트로 그려 두면 예외 케이스를 빠뜨렸는지 한눈에 확인할 수 있습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">API 연동 문서</strong> — 클라이언트, 서버, 외부 서비스 사이의 요청·응답 순서를 시퀀스 다이어그램으로 남기면 신규 팀원이 구조를 빨리 이해합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">DB 설계 리뷰</strong> — 테이블 간 1:N, N:M 관계를 ER 다이어그램으로 그려 PR 설명에 첨부하면 리뷰어가 스키마 변경을 파악하기 쉽습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">일정 공유</strong> — 간트 차트로 작업 순서와 선후 관계를 정리하면 회의 자료나 주간 보고에 그대로 넣을 수 있습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">브랜치 전략 설명</strong> — Git 그래프로 feature·hotfix 브랜치가 언제 갈라지고 합쳐지는지 보여 주면 협업 규칙을 설명하기 수월합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          SVG와 PNG 내보내기 비교
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">항목</th>
                <th className="text-left py-2 px-3 font-semibold">SVG</th>
                <th className="text-left py-2 px-3 font-semibold">PNG</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">형식</td>
                <td className="py-2 px-3">벡터 (확대해도 선명)</td>
                <td className="py-2 px-3">비트맵 이미지 (고해상도로 변환)</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">배경</td>
                <td className="py-2 px-3">다이어그램 원본 그대로</td>
                <td className="py-2 px-3">라이트모드는 흰색, 다크모드는 어두운 배경으로 채움</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">적합한 곳</td>
                <td className="py-2 px-3">웹 페이지, 문서, 추가 편집</td>
                <td className="py-2 px-3">슬라이드, 메신저, SNS, 이미지만 받는 곳</td>
              </tr>
              <tr>
                <td className="py-2 px-3">참고</td>
                <td className="py-2 px-3">벡터 편집 프로그램에서 열어 수정 가능</td>
                <td className="py-2 px-3">아주 큰 다이어그램은 브라우저 캔버스 한계 때문에 배율이 자동으로 낮아짐</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          자주 막히는 문법과 주의사항
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li>노드 이름에 괄호나 특수문자가 들어가면 모양 기호로 해석될 수 있습니다. 이럴 땐 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'A["결제 (카드)"]'}</code>처럼 큰따옴표로 감싸세요.</li>
          <li>플로우차트에서 소문자 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">end</code>를 노드 이름으로 쓰면 서브그래프 종료 키워드와 겹쳐 오류가 납니다. <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">End</code>처럼 대문자를 섞어 쓰는 것이 안전합니다.</li>
          <li>첫 줄의 선언(<code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">graph TD</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">sequenceDiagram</code> 등)이 빠지거나 오타가 있으면 아무것도 그려지지 않습니다.</li>
          <li><code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">%%</code>로 시작하는 줄은 주석으로 처리되어 다이어그램에 표시되지 않습니다.</li>
          <li>Mermaid는 버전에 따라 지원 문법이 조금씩 다릅니다. 여기서 잘 보이던 코드가 다른 서비스에서 깨진다면, 해당 서비스가 쓰는 Mermaid 버전이 오래된 것일 수 있습니다.</li>
          <li>노드가 수십 개를 넘어가면 자동 배치 결과가 복잡해집니다. 서브그래프로 묶거나 다이어그램을 여러 개로 나누는 편이 읽기 좋습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '머메이드 문법을 모르는데 사용할 수 있나요?',
            answer: '템플릿을 클릭하면 예제 코드가 자동으로 입력됩니다. 예제를 수정하면서 익히는 것이 가장 빠른 방법입니다.',
          },
          {
            question: 'SVG와 PNG 중 어떤 형식으로 다운로드해야 하나요?',
            answer: 'SVG는 벡터 형식으로 확대해도 선명하며, 웹이나 문서에 적합합니다. PNG는 슬라이드나 SNS 공유에 적합합니다.',
          },
          {
            question: 'GitHub README에서 사용하는 문법과 동일한가요?',
            answer: '네, 동일합니다. 여기서 작성한 코드를 GitHub 마크다운의 ```mermaid 코드 블록에 그대로 복사하면 됩니다.',
          },
          {
            question: '다이어그램이 렌더링되지 않아요',
            answer: '구문에 오류가 있을 수 있습니다. 오류 메시지를 확인하고, 템플릿을 참고하여 문법을 수정해 보세요.',
          },
          {
            question: '입력한 코드가 서버로 전송되나요?',
            answer: '다이어그램 렌더링은 브라우저 안에서 이루어지고, 코드는 사용 중인 브라우저 저장소에만 보관됩니다. 다만 공유 링크에는 코드가 인코딩되어 주소에 포함되므로, 민감한 내용이 담긴 링크는 공유 대상을 신경 써 주세요.',
          },
        ]}
      />
    </div>
  );
}
