'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  from: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
  to: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
  items: InvoiceItem[];
  notes: string;
  taxRate: number;
}

const initialData: InvoiceData = {
  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  from: { name: '', address: '', phone: '', email: '' },
  to: { name: '', address: '', phone: '', email: '' },
  items: [{ id: '1', description: '', quantity: 1, unitPrice: 0 }],
  notes: '',
  taxRate: 10,
};

export function InvoiceGenerator() {
  const [data, setData] = useState<InvoiceData>(initialData);
  const [showPreview, setShowPreview] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const addItem = () => {
    setData((prev) => ({
      ...prev,
      items: [...prev.items, { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0 }],
    }));
  };

  const removeItem = (id: string) => {
    if (data.items.length <= 1) return;
    setData((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * (data.taxRate / 100);
  const total = subtotal + tax;

  const formatCurrency = (n: number) => n.toLocaleString('ko-KR') + '원';

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>견적서 - ${data.invoiceNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Malgun Gothic', sans-serif; padding: 40px; color: #333; }
          .invoice { max-width: 800px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
          .title { font-size: 32px; font-weight: bold; color: #2563eb; }
          .invoice-info { text-align: right; }
          .invoice-info p { margin: 4px 0; color: #666; }
          .parties { display: flex; gap: 40px; margin-bottom: 30px; }
          .party { flex: 1; }
          .party-label { font-size: 12px; color: #666; margin-bottom: 8px; text-transform: uppercase; }
          .party-name { font-size: 18px; font-weight: bold; margin-bottom: 4px; }
          .party-detail { color: #666; font-size: 14px; line-height: 1.6; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { background: #f3f4f6; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666; }
          td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
          .text-right { text-align: right; }
          .totals { margin-left: auto; width: 300px; }
          .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
          .totals-row.total { font-size: 20px; font-weight: bold; border-top: 2px solid #333; padding-top: 12px; margin-top: 8px; }
          .notes { margin-top: 40px; padding: 20px; background: #f9fafb; border-radius: 8px; }
          .notes-label { font-size: 12px; color: #666; margin-bottom: 8px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="invoice">
          <div class="header">
            <div class="title">견적서</div>
            <div class="invoice-info">
              <p><strong>견적번호:</strong> ${data.invoiceNumber}</p>
              <p><strong>발행일:</strong> ${data.date}</p>
              <p><strong>유효기간:</strong> ${data.dueDate}</p>
            </div>
          </div>

          <div class="parties">
            <div class="party">
              <div class="party-label">공급자</div>
              <div class="party-name">${data.from.name || '-'}</div>
              <div class="party-detail">
                ${data.from.address ? data.from.address + '<br>' : ''}
                ${data.from.phone ? data.from.phone + '<br>' : ''}
                ${data.from.email || ''}
              </div>
            </div>
            <div class="party">
              <div class="party-label">공급받는자</div>
              <div class="party-name">${data.to.name || '-'}</div>
              <div class="party-detail">
                ${data.to.address ? data.to.address + '<br>' : ''}
                ${data.to.phone ? data.to.phone + '<br>' : ''}
                ${data.to.email || ''}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>품목</th>
                <th class="text-right">수량</th>
                <th class="text-right">단가</th>
                <th class="text-right">금액</th>
              </tr>
            </thead>
            <tbody>
              ${data.items
                .map(
                  (item) => `
                <tr>
                  <td>${item.description || '-'}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">${item.unitPrice.toLocaleString()}원</td>
                  <td class="text-right">${(item.quantity * item.unitPrice).toLocaleString()}원</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-row">
              <span>공급가액</span>
              <span>${subtotal.toLocaleString()}원</span>
            </div>
            <div class="totals-row">
              <span>부가세 (${data.taxRate}%)</span>
              <span>${tax.toLocaleString()}원</span>
            </div>
            <div class="totals-row total">
              <span>합계</span>
              <span>${total.toLocaleString()}원</span>
            </div>
          </div>

          ${
            data.notes
              ? `
            <div class="notes">
              <div class="notes-label">비고</div>
              <div>${data.notes}</div>
            </div>
          `
              : ''
          }
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-4">
      {/* 기본 정보 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">기본 정보</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">견적번호</label>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) => setData((prev) => ({ ...prev, invoiceNumber: e.target.value }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">발행일</label>
            <input
              type="date"
              value={data.date}
              onChange={(e) => setData((prev) => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">유효기간</label>
            <input
              type="date"
              value={data.dueDate}
              onChange={(e) => setData((prev) => ({ ...prev, dueDate: e.target.value }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
        </div>
      </Card>

      {/* 공급자 / 공급받는자 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">공급자 (보내는 쪽)</h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="상호/이름"
              value={data.from.name}
              onChange={(e) => setData((prev) => ({ ...prev, from: { ...prev.from, name: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="text"
              placeholder="주소"
              value={data.from.address}
              onChange={(e) => setData((prev) => ({ ...prev, from: { ...prev.from, address: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="text"
              placeholder="연락처"
              value={data.from.phone}
              onChange={(e) => setData((prev) => ({ ...prev, from: { ...prev.from, phone: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="email"
              placeholder="이메일"
              value={data.from.email}
              onChange={(e) => setData((prev) => ({ ...prev, from: { ...prev.from, email: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
        </Card>

        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">공급받는자 (받는 쪽)</h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="상호/이름"
              value={data.to.name}
              onChange={(e) => setData((prev) => ({ ...prev, to: { ...prev.to, name: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="text"
              placeholder="주소"
              value={data.to.address}
              onChange={(e) => setData((prev) => ({ ...prev, to: { ...prev.to, address: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="text"
              placeholder="연락처"
              value={data.to.phone}
              onChange={(e) => setData((prev) => ({ ...prev, to: { ...prev.to, phone: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <input
              type="email"
              placeholder="이메일"
              value={data.to.email}
              onChange={(e) => setData((prev) => ({ ...prev, to: { ...prev.to, email: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
          </div>
        </Card>
      </div>

      {/* 품목 */}
      <Card variant="bordered" className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">품목</h3>
          <Button variant="secondary" size="sm" onClick={addItem}>
            + 품목 추가
          </Button>
        </div>

        <div className="space-y-2">
          {data.items.map((item, idx) => (
            <div key={item.id} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="품목명"
                value={item.description}
                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                className="flex-1 px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              />
              <input
                type="number"
                placeholder="수량"
                value={item.quantity}
                onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                className="w-20 px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-right"
              />
              <input
                type="number"
                placeholder="단가"
                value={item.unitPrice}
                onChange={(e) => updateItem(item.id, 'unitPrice', parseInt(e.target.value) || 0)}
                className="w-28 px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-right"
              />
              <span className="w-28 text-right text-sm font-medium">
                {formatCurrency(item.quantity * item.unitPrice)}
              </span>
              <button
                onClick={() => removeItem(item.id)}
                disabled={data.items.length <= 1}
                className="text-red-500 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* 합계 */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-3 items-center mb-2">
            <span className="text-sm text-gray-500">부가세율</span>
            <input
              type="number"
              value={data.taxRate}
              onChange={(e) => setData((prev) => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
              className="w-16 px-2 py-1 text-sm border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-right"
            />
            <span className="text-sm text-gray-500">%</span>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">공급가액</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">부가세</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200 dark:border-gray-700">
              <span>합계</span>
              <span className="text-blue-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 비고 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">비고</h3>
        <textarea
          value={data.notes}
          onChange={(e) => setData((prev) => ({ ...prev, notes: e.target.value }))}
          placeholder="추가 메모사항"
          rows={3}
          className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 resize-none"
        />
      </Card>

      {/* 버튼 */}
      <div className="flex gap-3">
        <Button onClick={handlePrint} className="flex-1">
          인쇄 / PDF 저장
        </Button>
        <Button variant="secondary" onClick={() => setData(initialData)}>
          초기화
        </Button>
      </div>

      <div className="text-xs text-gray-400 dark:text-gray-500">
        <p>• 인쇄 버튼을 누르면 브라우저 인쇄 창이 열립니다</p>
        <p>• PDF로 저장하려면 인쇄 창에서 &quot;PDF로 저장&quot;을 선택하세요</p>
      </div>

      {/* 숨김 프린트 영역 */}
      <div ref={printRef} className="hidden" />

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📄 견적서/인보이스 생성기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">견적서 생성기는 품목·수량·단가만 입력하면 전문적인 견적서를 자동으로 만들어주는 도구입니다.</strong>{' '}
          공급자와 공급받는자 정보를 입력하고 <strong>부가세율</strong>을 설정하면 자동 계산됩니다.
          작성된 견적서는 <strong>브라우저 인쇄 기능</strong>을 통해 PDF로 저장하거나 바로 출력할 수 있습니다.
          별도의 프로그램 설치 없이 웹에서 바로 깔끔한 견적서를 만들 수 있어 <strong>프리랜서와 소규모 사업자</strong>에게 유용합니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">설치·회원가입 없이 <strong>웹에서 바로 출력 가능한 PDF</strong>를 생성합니다. 데이터는 모두 브라우저에서만 처리됩니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법 (단계별)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>기본 정보 확인</strong>: 견적번호는 INV-로 시작하는 번호가 자동으로 채워지고, 발행일은 오늘, 유효기간은 오늘로부터 30일 뒤로 설정됩니다. 모두 직접 수정할 수 있습니다.</li>
          <li><strong>공급자 입력</strong>: 견적서를 보내는 쪽의 상호(또는 이름), 주소, 연락처, 이메일을 입력합니다.</li>
          <li><strong>공급받는자 입력</strong>: 견적을 받는 고객의 상호, 주소, 연락처, 이메일을 입력합니다. 비워 둔 칸은 인쇄본에서 생략됩니다.</li>
          <li><strong>품목 작성</strong>: 품목명·수량·단가를 입력하면 품목별 금액(수량 × 단가)이 바로 계산됩니다. &quot;+ 품목 추가&quot;로 줄을 늘리고 ✕ 버튼으로 삭제할 수 있습니다(최소 1줄은 유지).</li>
          <li><strong>부가세율 확인</strong>: 기본값은 10%이며, 면세 거래라면 0으로 바꾸는 등 상황에 맞게 조정합니다. 공급가액·부가세·합계가 자동으로 갱신됩니다.</li>
          <li><strong>비고 작성 후 출력</strong>: 결제 조건, 납기 등 추가 안내를 비고란에 적고 &quot;인쇄 / PDF 저장&quot;을 눌러 출력하거나 PDF로 저장합니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 견적서에 꼭 들어가야 할 항목
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">항목</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">왜 필요한가</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">견적번호</td><td className="py-2 px-2">수정본이 여러 개일 때 어떤 견적을 기준으로 이야기하는지 구분하는 기준이 됩니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">발행일·유효기간</td><td className="py-2 px-2">언제까지 이 금액이 유효한지 알려 줘서, 시간이 지난 뒤 단가가 바뀌어도 혼선이 줄어듭니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">공급자·공급받는자</td><td className="py-2 px-2">누가 누구에게 제시한 견적인지 명확히 하고, 문의할 연락처를 남깁니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">품목·수량·단가</td><td className="py-2 px-2">금액이 어떻게 산출됐는지 보여 주는 근거입니다. 범위가 구체적일수록 추가 비용 분쟁이 줄어듭니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">공급가액·부가세·합계</td><td className="py-2 px-2">부가세가 별도인지 포함인지 숫자로 드러나 고객이 실제 지불액을 바로 확인할 수 있습니다.</td></tr>
              <tr><td className="py-2 px-2 font-medium">비고 (조건)</td><td className="py-2 px-2">결제 방식, 선금 비율, 납기, 수정 횟수처럼 금액 외에 합의해야 할 조건을 적는 자리입니다.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 견적서 vs 인보이스 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구분</th>
                <th className="text-left py-2 px-2">견적서</th>
                <th className="text-left py-2 px-2">인보이스 (청구서)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">발행 시점</td><td>계약 전 (예상 금액)</td><td>작업 완료 후 (확정 금액)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">법적 효력</td><td>참고용 (계약 아님)</td><td>대금 청구 근거</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">유효기간</td><td>보통 30일</td><td>결제 기한 명시</td></tr>
              <tr><td className="py-2 px-2 font-medium">포함 내용</td><td>예상 품목, 수량, 단가</td><td>확정 품목, 결제 정보</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧾 견적서와 세금계산서는 다릅니다
        </h2>
        <p className="text-sm leading-relaxed">
          이 도구로 만든 문서는 <strong>거래 전 금액을 안내하는 견적서</strong>이며, 부가가치세법에 따른 <strong>세금계산서가 아닙니다</strong>.
          세금계산서는 사업자등록번호 등 법정 기재 사항을 갖춰 발급해야 하고, 법인사업자 등 의무 발급 대상은 국세청 홈택스나 인증된 전자세금계산서 시스템으로 발급하는 것이 일반적입니다.
          따라서 실제 대금을 받고 부가세 신고에 반영하려면 견적서와 별도로 세금계산서(또는 현금영수증·카드 매출전표 등 적격 증빙)를 발행해야 합니다.
          견적서는 &quot;이 조건이면 이 금액&quot;이라는 제안서 역할로 이해하는 것이 정확합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 견적서 작성 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>품목 상세 기술</strong>: &quot;디자인 작업&quot;보다 &quot;로고 디자인 A4 1종 (3차 수정 포함)&quot;처럼 구체적으로</li>
          <li><strong>유효기간 명시</strong>: 물가 변동에 대비해 견적 유효기간을 반드시 표시</li>
          <li><strong>부가세 별도/포함</strong>: 부가세 포함 여부를 명확히 (B2B는 별도가 일반적)</li>
          <li><strong>결제 조건</strong>: 선금/중도금/잔금 비율을 비고란에 명시하면 분쟁 방지</li>
          <li><strong>작업 단위로 쪼개기</strong>: 기획·디자인·개발처럼 단계별로 품목을 나누면 고객이 일부 범위만 조정하고 싶을 때 다시 계산하기 쉽습니다.</li>
          <li><strong>번호 규칙 통일</strong>: 수정 견적을 보낼 때는 기존 번호 뒤에 -R1, -R2처럼 표시해 최신본을 쉽게 구분하세요.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 사용 시 주의사항
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>입력 내용은 서버에 저장되지 않고 현재 화면에만 남습니다. 새로고침하거나 &quot;초기화&quot;를 누르면 사라지므로, 완성 후 바로 PDF로 저장해 두세요.</li>
          <li>인쇄 버튼은 새 창을 열어 인쇄 화면을 띄웁니다. 아무 반응이 없다면 브라우저의 팝업 차단 설정을 확인하세요.</li>
          <li>수량과 단가는 정수(원 단위)로 입력됩니다. 부가세율에 따라 부가세에 1원 미만 소수가 생길 수 있으니 필요하면 단가를 조정하세요.</li>
          <li>비고란의 줄바꿈은 인쇄본에서 한 줄로 이어질 수 있으니 문장 단위로 짧게 정리하는 것이 좋습니다.</li>
          <li>이 페이지의 설명은 일반적인 정보이며 세무·법률 자문이 아닙니다. 과세 여부나 증빙 처리는 세무사 등 전문가에게 확인하세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '견적서에 도장/서명이 필요한가요?',
            answer: '견적서는 법적 계약서가 아니므로 도장이나 서명이 필수는 아닙니다. 다만 공식 문서로 사용하려면 사업자 직인이나 서명을 추가하는 것이 신뢰성을 높입니다.',
          },
          {
            question: 'PDF로 저장하려면 어떻게 하나요?',
            answer: '"인쇄 / PDF 저장" 버튼을 클릭하면 브라우저 인쇄 창이 열립니다. 여기서 프린터 대신 "PDF로 저장" 또는 "Microsoft Print to PDF"를 선택하면 PDF 파일로 저장됩니다.',
          },
          {
            question: '견적서 번호는 어떻게 관리하나요?',
            answer: '자동 생성된 번호를 사용하거나 직접 입력할 수 있습니다. 일반적으로 "연도-월-일련번호" 형식(예: 2024-01-001)으로 관리하면 추적이 쉽습니다.',
          },
          {
            question: '부가세 포함 금액으로 견적을 내고 싶으면 어떻게 하나요?',
            answer: '이 도구는 입력한 단가를 공급가액으로 보고 그 위에 부가세를 더하는 방식입니다. 부가세가 포함된 최종 금액만 보여 주고 싶다면 부가세율을 0으로 두고 단가에 부가세 포함 금액을 입력한 뒤, 비고란에 "부가세 포함"이라고 적어 두면 됩니다.',
          },
          {
            question: '입력한 거래처 정보가 외부로 전송되나요?',
            answer: '아니요. 모든 계산과 문서 생성은 브라우저 안에서만 이루어지며, 입력값을 서버로 보내거나 저장하지 않습니다. 대신 페이지를 닫으면 내용도 함께 사라집니다.',
          },
        ]}
      />
    </div>
  );
}
