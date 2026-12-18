import type {
  Domain,
  Course,
  Chapter,
  Lesson,
  Question,
} from '@/lib/types';

export interface SeedBundle {
  domains: Domain[];
  courses: Course[];
  chapters: Chapter[];
  lessons: Lesson[];
  questions: Question[];
}

const NOW = '2026-12-01T08:00:00.000Z';

// Deterministic UUIDs so Drizzle DB seed & local demo mode share identical IDs
export const SEED_IDS = {
  domains: {
    biz: '11111111-1111-4111-8111-111111111101',
    finance: '11111111-1111-4111-8111-111111111102',
    accounting: '11111111-1111-4111-8111-111111111103',
    economics: '11111111-1111-4111-8111-111111111104',
    analytics: '11111111-1111-4111-8111-111111111105',
    excel: '11111111-1111-4111-8111-111111111106',
    workplace: '11111111-1111-4111-8111-111111111107',
    aiBiz: '11111111-1111-4111-8111-111111111108',
  },
  courses: {
    compound: '22222222-2222-4222-8222-222222222201',
    pricing: '22222222-2222-4222-8222-222222222202',
    statements: '22222222-2222-4222-8222-222222222203',
    kpi: '22222222-2222-4222-8222-222222222204',
  },
  chapters: {
    compCh1: '33333333-3333-4333-8333-333333333301',
    compCh2: '33333333-3333-4333-8333-333333333302',
    priceCh1: '33333333-3333-4333-8333-333333333303',
    stmtCh1: '33333333-3333-4333-8333-333333333304',
    kpiCh1: '33333333-3333-4333-8333-333333333305',
  },
  lessons: {
    compL1: '44444444-4444-4444-8444-444444444401',
    compL2: '44444444-4444-4444-8444-444444444402',
    compL3: '44444444-4444-4444-8444-444444444403',
    priceL1: '44444444-4444-4444-8444-444444444404',
    priceL2: '44444444-4444-4444-8444-444444444405',
    stmtL1: '44444444-4444-4444-8444-444444444406',
    stmtL2: '44444444-4444-4444-8444-444444444407',
    kpiL1: '44444444-4444-4444-8444-444444444408',
  },
};

export function createSeedBundle(): SeedBundle {
  const domains: Domain[] = [
    {
      id: SEED_IDS.domains.biz,
      slug: 'business-management',
      title: '商業管理與企業經營',
      description: '掌握商業模式、定價策略、成本結構與營運優化核心思維。',
      icon: 'Briefcase',
      accentColor: 'indigo',
      sortOrder: 1,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.finance,
      slug: 'finance-investing',
      title: '金融與投資基礎知識',
      description: '從貨幣時間價值、複利成長到資產配置與風險報酬管理。',
      icon: 'TrendingUp',
      accentColor: 'emerald',
      sortOrder: 2,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.accounting,
      slug: 'financial-statements',
      title: '財務報表與財務分析',
      description: '讀懂損益表、資產負債表與現金流量表，快速評估企業體質。',
      icon: 'FileSpreadsheet',
      accentColor: 'amber',
      sortOrder: 3,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.economics,
      slug: 'economics-markets',
      title: '經濟學與市場概念',
      description: '理解供需法則、通膨利率、景氣循環與市場競爭結構。',
      icon: 'Globe',
      accentColor: 'sky',
      sortOrder: 4,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.analytics,
      slug: 'data-analytics',
      title: '數據分析與商業決策',
      description: '運用 KPI 拆解、漏斗分析與統計思維做出有根據的決策。',
      icon: 'BarChart3',
      accentColor: 'violet',
      sortOrder: 5,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.excel,
      slug: 'excel-productivity',
      title: 'Excel 與職場數位工具',
      description: '精通試算表函數、樞紐分析表與自動化報表工作流。',
      icon: 'Table2',
      accentColor: 'teal',
      sortOrder: 6,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.workplace,
      slug: 'workplace-communication',
      title: '職場溝通、簡報與管理技能',
      description: '金字塔表達、向上管理、商業簡報敘事與跨部門協作。',
      icon: 'Presentation',
      accentColor: 'rose',
      sortOrder: 7,
      isPublished: true,
      createdAt: NOW,
    },
    {
      id: SEED_IDS.domains.aiBiz,
      slug: 'ai-business',
      title: 'AI 工具與商業應用',
      description: '將生成式 AI 導入市場研究、文案行銷、財報摘要與日常流程。',
      icon: 'Sparkles',
      accentColor: 'fuchsia',
      sortOrder: 8,
      isPublished: true,
      createdAt: NOW,
    },
  ];

  const courses: Course[] = [
    {
      id: SEED_IDS.courses.compound,
      domainId: SEED_IDS.domains.finance,
      slug: 'compound-investing-101',
      title: '個人理財與複利投資入門',
      subtitle: '從零理解時間價值、定期定額與通膨實質報酬',
      description:
        '這門課將用直覺的互動圖表與生活案例，帶你徹底理解複利成長曲線、72 法則、定期定額策略與風險報酬取捨，建立可長期執行的個人資產累積計畫。',
      level: 'beginner',
      coverImageUrl: null,
      estimatedMinutes: 35,
      sortOrder: 1,
      isPublished: true,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: SEED_IDS.courses.pricing,
      domainId: SEED_IDS.domains.biz,
      slug: 'pricing-breakeven-mastery',
      title: '商業定價與成本結構實戰',
      subtitle: '拆解固定成本、邊際貢獻與損益兩平分析',
      description:
        '不論是創業開咖啡廳、經營電商或擔任產品經理，定價與成本控管都是獲利命脈。透過即時損益兩平模擬器，親手實驗價格與銷量對淨利的槓桿效應。',
      level: 'beginner',
      coverImageUrl: null,
      estimatedMinutes: 25,
      sortOrder: 2,
      isPublished: true,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: SEED_IDS.courses.statements,
      domainId: SEED_IDS.domains.accounting,
      slug: 'financial-statements-analysis',
      title: '三大財務報表與關鍵指標解讀',
      subtitle: '掌握毛利率、ROE 杜邦分析與償債能力體檢',
      description:
        '不需要會計背景也能看懂企業財報！本課程聚焦投資人與管理者最常看的五大關鍵財務比率，並讓你直接調整報表數字，觀察指標如何連動變化。',
      level: 'intermediate',
      coverImageUrl: null,
      estimatedMinutes: 30,
      sortOrder: 3,
      isPublished: true,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: SEED_IDS.courses.kpi,
      domainId: SEED_IDS.domains.analytics,
      slug: 'business-kpi-analytics',
      title: '商業數據思維與 KPI 指標拆解',
      subtitle: '把模糊業績目標轉化為可執行的成長槓桿',
      description:
        '學會拆解營收公式、辨識虛榮指標與核心北極星指標，並用簡單的商業漏斗找出最有回報率的改善環節。',
      level: 'beginner',
      coverImageUrl: null,
      estimatedMinutes: 20,
      sortOrder: 4,
      isPublished: true,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  const chapters: Chapter[] = [
    {
      id: SEED_IDS.chapters.compCh1,
      courseId: SEED_IDS.courses.compound,
      title: '第一章：時間價值與複利的數學直覺',
      description: '掌握單利與複利的差異、72 法則與定期定額的長期威力。',
      sortOrder: 1,
    },
    {
      id: SEED_IDS.chapters.compCh2,
      courseId: SEED_IDS.courses.compound,
      title: '第二章：通膨與實質報酬思考',
      description: '區分名目報酬與實質購買力，避開「看似安全卻變窮」的陷阱。',
      sortOrder: 2,
    },
    {
      id: SEED_IDS.chapters.priceCh1,
      courseId: SEED_IDS.courses.pricing,
      title: '第一章：成本拆解與損益兩平點實戰',
      description: '建立定價與成本直覺，算出每個月至少要賣出多少件才會開始賺錢。',
      sortOrder: 1,
    },
    {
      id: SEED_IDS.chapters.stmtCh1,
      courseId: SEED_IDS.courses.statements,
      title: '第一章：獲利能力與財務健檢核心比率',
      description: '用毛利率、淨利率、ROE 與流動比率快速診斷一家公司的經營品質。',
      sortOrder: 1,
    },
    {
      id: SEED_IDS.chapters.kpiCh1,
      courseId: SEED_IDS.courses.kpi,
      title: '第一章：從營收公式看懂商業成長槓桿',
      description: '拆解流量、轉換率、客單價與回購率四個關鍵乘數。',
      sortOrder: 1,
    },
  ];

  const lessons: Lesson[] = [
    {
      id: SEED_IDS.lessons.compL1,
      chapterId: SEED_IDS.chapters.compCh1,
      slug: 'compound-interest-power',
      title: '單利 vs. 複利：雪球效應背後的數學',
      estimatedMinutes: 12,
      sortOrder: 1,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'compound_interest',
      simulatorConfig: {
        title: '複利與定期定額投資模擬器',
        description: '拖動滑桿觀察：拉長投資年期或微調年化報酬率，對最終資產的影響有多大！',
        initialPrincipal: 100000,
        monthlyContribution: 10000,
        annualRate: 7,
        years: 20,
      },
      contentMd: `## 為什麼愛因斯坦稱複利為「世界第八大奇蹟」？

在理財世界裡，**時間**往往比你一開始有多少本金更重要。理解這個現象的核心，在於區分**單利（Simple Interest）**與**複利（Compound Interest）**。

### 1. 核心公式比較

- **單利**：每一期都只用「原始本金」計算利息，利息不會再產生利息。
  $$FV_{\\text{單利}} = PV \\times (1 + r \\times n)$$

- **複利**：每一期產生的利息會併入本金，下一期一起滾動生息：
  $$FV_{\\text{複利}} = PV \\times (1 + r)^n$$

其中：
- $PV$ = 期初本金（Present Value）
- $r$ = 每期報酬率（例如年化報酬率 $7\\% = 0.07$）
- $n$ = 複利期數（例如投資年數）

### 2. 實用心算工具：72 法則（Rule of 72）

想知道一筆資產在固定年化報酬率下，**大約需要幾年翻倍**？只要把 $72$ 除以年化報酬率百分比即可：

$$\\text{翻倍年數} \\approx \\frac{72}{r\\%}$$

| 投資工具假設 | 年化報酬率 | 資產翻倍約需年數 |
| --- | --- | --- |
| 銀行定存 | 1.5% | 約 48 年 |
| 穩健債券組合 | 4% | 約 18 年 |
| 全球指數型 ETF（長期平均） | 7.2% | 約 10 年 |

> **互動實驗任務**：請在下方模擬器中，試著把「投資年期」從 **10 年拉到 30 年**，觀察紫色「複利收益」區域何時正式超越藍色的「累積投入本金」！`,
    },
    {
      id: SEED_IDS.lessons.compL2,
      chapterId: SEED_IDS.chapters.compCh1,
      slug: 'dollar-cost-averaging',
      title: '定期定額（DCA）與紀律投入策略',
      estimatedMinutes: 12,
      sortOrder: 2,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'compound_interest',
      simulatorConfig: {
        title: '小資定期定額 25 年試算',
        description: '假設從零開始（期初本金 0），每月固定投入 NT$8,000，看看長期紀律的效果。',
        initialPrincipal: 0,
        monthlyContribution: 8000,
        annualRate: 8,
        years: 25,
      },
      contentMd: `## 沒有一大筆本金，也能靠複利翻身嗎？

多數上班族領的是月薪，而不是一次擁有一百萬。**定期定額（Dollar-Cost Averaging, DCA）** 就是專為薪資族設計的複利引擎。

### 定期定額終值公式

若每月固定投入 $PMT$，月報酬率為 $r_m = \\frac{r}{12}$，持續 $N = 12n$ 個月，期末總資產為：

$$FV = PMT \\times \\frac{(1 + r_m)^N - 1}{r_m}$$

### 定期定額的三大優勢

1. **自動化紀律**：發薪日自動扣款，避免「月底沒錢可存」的人性弱點。
2. **微笑曲線效應**：市場下跌時同樣金額買到更多單位數，拉低平均持有成本。
3. **降低擇時壓力**：不需要精準預測明天是高點還是低點，把焦點放回本業收入成長。`,
    },
    {
      id: SEED_IDS.lessons.compL3,
      chapterId: SEED_IDS.chapters.compCh2,
      slug: 'inflation-and-real-return',
      title: '通膨侵蝕與實質報酬率計算',
      estimatedMinutes: 11,
      sortOrder: 1,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'none',
      simulatorConfig: null,
      contentMd: `## 為什麼把錢放活存，其實是在穩定縮水？

當你在新聞上看到「今年消費者物價指數（CPI）年增 3%」，代表去年 100 元買得到的商品，今年要花 103 元。

### 費雪方程式（Fisher Equation）

計算投資到底有沒有真的讓你變有錢，要看扣除通膨後的**實質報酬率（Real Return）**：

$$1 + r_{\\text{實質}} = \\frac{1 + r_{\\text{名目}}}{1 + \\pi}$$

實務上當通膨率 $\\pi$ 不高時，可近似為：

$$r_{\\text{實質}} \\approx r_{\\text{名目}} - \\pi$$

舉例來說：若銀行定存利率為 $1.5\\%$，但當年通膨率為 $2.5\\%$，你的實質報酬率約為 $-1.0\\%$，代表購買力正悄悄流失。`,
    },
    {
      id: SEED_IDS.lessons.priceL1,
      chapterId: SEED_IDS.chapters.priceCh1,
      slug: 'breakeven-point-fundamentals',
      title: '固定成本、變動成本與損益兩平點（BEP）',
      estimatedMinutes: 13,
      sortOrder: 1,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'break_even',
      simulatorConfig: {
        title: '精品咖啡店損益兩平模擬器',
        description: '假設你開了一家街角咖啡店：月固定成本 NT$120,000，每杯材料變動成本 NT$45，定價 NT$145。調整參數觀察何時轉虧為盈！',
        fixedCost: 120000,
        variableCostPerUnit: 45,
        pricePerUnit: 145,
        expectedUnits: 1600,
      },
      contentMd: `## 營業額很高，為什麼月底結算還是虧錢？

許多新手創業者最常犯的錯，就是只看「賣了多少錢（營收）」，卻沒算清楚**每賣出一單位到底幫你貢獻多少利潤**。

### 1. 拆解兩種核心成本

- **固定成本（Fixed Cost, $FC$）**：不管這個月賣出 1 杯還是 1,000 杯都必須支付的費用，例如店租、正職底薪、設備折舊、SaaS 軟體月費。
- **單位變動成本（Variable Cost, $VC$）**：每多賣出一單位才會產生的成本，例如咖啡豆、鮮奶、杯材、金流手續費、包材運費。

### 2. 單位邊際貢獻與損益兩平公式

每賣出一件商品，扣除變動成本後剩下可用來「填補固定成本」的金額，稱為**單位邊際貢獻（Contribution Margin per Unit）**：

$$CM = P - VC$$

當總邊際貢獻剛好等於固定成本時，淨利為 0，這就是**損益兩平點（Break-Even Point, BEP）**：

$$BEP_{\\text{銷量}} = \\frac{FC}{P - VC}$$

$$BEP_{\\text{營收}} = BEP_{\\text{銷量}} \\times P = \\frac{FC}{\\text{邊際貢獻率}}$$

> **動手試試看**：在下方的模擬器中，把「商品售價」調高 NT\$15，觀察損益兩平杯數立刻大幅下降多少！`,
    },
    {
      id: SEED_IDS.lessons.priceL2,
      chapterId: SEED_IDS.chapters.priceCh1,
      slug: 'pricing-leverage-sensitivity',
      title: '定價槓桿：漲價 10% vs. 銷量增加 10%',
      estimatedMinutes: 12,
      sortOrder: 2,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'break_even',
      simulatorConfig: {
        title: '電商產品定價槓桿實驗室',
        description: '試著比較「單價從 500 漲到 550（+10%）」與「銷量從 1,000 增到 1,100（+10%）」哪一個帶來更高淨利！',
        fixedCost: 180000,
        variableCostPerUnit: 250,
        pricePerUnit: 500,
        expectedUnits: 1000,
      },
      contentMd: `## 為什麼管理大師說「定價是最強大的獲利槓桿」？

假設你的電商品牌目前條件如下：
- 售價 $P = 500$ 元
- 單位變動成本 $VC = 250$ 元
- 固定成本 $FC = 180,000$ 元
- 月銷量 $Q = 1,000$ 件
- 目前月淨利 $= (500 - 250) \\times 1,000 - 180,000 = 70,000$ 元

### 兩種方案對決

1. **方案 A（銷量 +10% 至 1,100 件）**：
   多賣 100 件也要多付 100 件的變動成本，淨利增加 $250 \\times 100 = +25,000$ 元（淨利成長 **+35.7%**）。
2. **方案 B（售價 +10% 至 550 元，假設銷量不變）**：
   多出來的 50 元**完全沒有額外變動成本**，100% 直接流進淨利！淨利增加 $50 \\times 1,000 = +50,000$ 元（淨利成長 **+71.4%**）！

> 當然，實務上調價必須搭配品牌價值、產品差異化與價格彈性考量；重點是別輕易陷入無底線的「削價搶市」陷阱。`,
    },
    {
      id: SEED_IDS.lessons.stmtL1,
      chapterId: SEED_IDS.chapters.stmtCh1,
      slug: 'gross-margin-and-roe',
      title: '毛利率、淨利率與 ROE 杜邦分析體檢',
      estimatedMinutes: 15,
      sortOrder: 1,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'financial_ratios',
      simulatorConfig: {
        title: '企業財報關鍵比率互動體檢器',
        description: '調整下方企業的營收、成本、淨利與資產負債數字（單位：百萬元），即時查看五大財務比率與體質評級！',
        revenue: 1000,
        cogs: 580,
        netIncome: 150,
        currentAssets: 420,
        currentLiabilities: 200,
        totalAssets: 1200,
        equity: 750,
      },
      contentMd: `## 三分鐘看出一家公司「到底會不會賺錢」

看財報不需要從第一頁背到最後一頁。專業分析師與企業主最常透過**獲利能力指標**快速篩選出具備護城河的公司。

### 1. 三大核心獲利比率

1. **毛利率（Gross Margin）**：衡量產品本身的定價權與競爭力。
   $$\\text{毛利率} = \\frac{\\text{營業收入} - \\text{營業成本}}{\\text{營業收入}} \\times 100\\%$$

2. **淨利率（Net Profit Margin）**：扣除營業費用、利息與稅金後，每 100 元營收最後真正放進口袋的比例。
   $$\\text{淨利率} = \\frac{\\text{稅後淨利}}{\\text{營業收入}} \\times 100\\%$$

3. **股東權益報酬率（ROE）**：巴菲特最重視的指標，衡量公司幫股東運用自有資金賺錢的效率。
   $$\\text{ROE} = \\frac{\\text{稅後淨利}}{\\text{股東權益}} \\times 100\\%$$

### 2. 杜邦分析（DuPont Analysis）

把 ROE 拆成三個驅動因子，就能看出高 ROE 是靠「高利潤、高周轉，還是高負債槓桿」：

$$\\text{ROE} = \\underbrace{\\frac{\\text{稅後淨利}}{\\text{營業收入}}}_{\\text{淨利率}} \\times \\underbrace{\\frac{\\text{營業收入}}{\\text{總資產}}}_{\\text{總資產周轉率}} \\times \\underbrace{\\frac{\\text{總資產}}{\\text{股東權益}}}_{\\text{權益乘數}}$$`,
    },
    {
      id: SEED_IDS.lessons.stmtL2,
      chapterId: SEED_IDS.chapters.stmtCh1,
      slug: 'liquidity-and-solvency',
      title: '流動比率與短期償債風險控管',
      estimatedMinutes: 15,
      sortOrder: 2,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'financial_ratios',
      simulatorConfig: {
        title: '高槓桿危機壓力測試',
        description: '這是一家帳面有獲利、但流動負債偏高的公司。試著調高流動資產或降低流動負債，觀察財務健檢燈號何時轉綠！',
        revenue: 800,
        cogs: 520,
        netIncome: 64,
        currentAssets: 190,
        currentLiabilities: 220,
        totalAssets: 950,
        equity: 300,
      },
      contentMd: `## 為什麼「賺錢的公司」也會倒閉？

商業史上許多企業並不是因為沒賺錢而倒閉，而是因為**短期周轉不靈（黑字倒閉）**。當貨款還沒收回來、短期借款卻到期時，流動性風險就會爆發。

### 1. 流動比率（Current Ratio）

$$\\text{流動比率} = \\frac{\\text{流動資產}}{\\text{流動負債}}$$

- 一般經驗法則：**$\\ge 1.5$ 倍（150%）** 較具安全緩衝。
- 若低於 **$1.0$ 倍**，代表短期內可動用的流動資產不足以償還一年內到期的流動負債，需高度警戒（少數超高現金周轉零售業除外）。

### 2. 負債權益比（Debt-to-Equity Ratio）

$$\\text{負債權益比} = \\frac{\\text{總負債}}{\\text{股東權益}} = \\frac{\\text{總資產} - \\text{股東權益}}{\\text{股東權益}}$$

適度舉債可以放大 ROE，但過高槓桿在升息或景氣反轉時會迅速吞噬企業利潤。`,
    },
    {
      id: SEED_IDS.lessons.kpiL1,
      chapterId: SEED_IDS.chapters.kpiCh1,
      slug: 'revenue-formula-breakdown',
      title: '營收公式拆解與商業漏斗診斷',
      estimatedMinutes: 20,
      sortOrder: 1,
      isPublished: true,
      updatedAt: NOW,
      simulatorType: 'none',
      simulatorConfig: null,
      contentMd: `## 別再只喊「今年業績要成長 30%」

優秀的商業分析師接到業績目標後，第一件事不是盲目投放廣告，而是把結果指標拆成可驗證的**驅動公式**：

$$\\text{總營收} = \\text{進站流量} \\times \\text{結帳轉換率} \\times \\text{平均客單價 (AOV)} \\times \\text{購買頻次}$$

### 乘法複利效應

假設上述四個因子各自只需要優化 **10%**，總營收會成長多少？不是 10%，也不是 40%，而是：

$$1.1 \\times 1.1 \\times 1.1 \\times 1.1 = 1.4641 \\implies +46.4\\%$$

這就是為什麼用數據找出「轉換率最低的那一關」做精準改善，往往比單純加倍廣告預算更有效。`,
    },
  ];

  const questions: Question[] = [
    // --- Lesson 1: Compound Interest (All 5 question types!) ---
    {
      id: '55555555-5555-4555-8555-555555555501',
      lessonId: SEED_IDS.lessons.compL1,
      type: 'single_choice',
      promptMd: '下列關於「單利」與「複利」的敘述，何者**正確**？',
      options: [
        { id: 'a', label: '單利每一期都會把利息併入本金重新計息' },
        { id: 'b', label: '複利在前期增長緩慢，但拉長投資年期後曲線會呈現指數加速' },
        { id: 'c', label: '在相同年化報酬率下，投資 20 年時單利與複利的結果差距很小' },
        { id: 'd', label: '複利只適用於銀行定存，不適用於股票或 ETF 投資' },
      ],
      correctAnswer: 'b',
      numericTolerance: null,
      numericUnit: null,
      explanationMd:
        '複利的核心在於「利滾利」：公式 $FV = PV(1+r)^n$ 為指數函數，時間 $n$ 越長，累積收益的斜率越陡峭。',
      sortOrder: 1,
    },
    {
      id: '55555555-5555-4555-8555-555555555502',
      lessonId: SEED_IDS.lessons.compL1,
      type: 'multi_choice',
      promptMd: '根據複利公式 $FV = PV(1+r)^n$，下列哪些做法能**顯著提升**最終累積資產？（複選）',
      options: [
        { id: 'a', label: '越早開始投資，拉長複利年期 n' },
        { id: 'b', label: '將每年配息或收益持續再投入，不中途提領花掉' },
        { id: 'c', label: '選擇費用率更低、長期年化報酬率較佳的資產配置' },
        { id: 'd', label: '每年把賺到的利息全數領出消費' },
      ],
      correctAnswer: ['a', 'b', 'c'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd:
        '拉長投資年期 $n$、維持報酬率 $r$（降低內扣費用）以及確保收益持續再投入，都是放大複利雪球的核心；若把利息領出消費，就退化成單利了。',
      sortOrder: 2,
    },
    {
      id: '55555555-5555-4555-8555-555555555503',
      lessonId: SEED_IDS.lessons.compL1,
      type: 'true_false',
      promptMd: '是非題：依據「72 法則」，年化報酬率 9% 的投資組合，本金大約需要 **8 年**就能翻倍。',
      options: null,
      correctAnswer: true,
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '正確！套用 72 法則：$\\frac{72}{9} = 8$ 年，精確計算 $(1.09)^8 \\approx 1.993$，非常接近 2 倍。',
      sortOrder: 3,
    },
    {
      id: '55555555-5555-4555-8555-555555555504',
      lessonId: SEED_IDS.lessons.compL1,
      type: 'fill_blank',
      promptMd: '填空題：理財上常用「用 72 除以年化報酬率百分比」來快速估算資產翻倍所需年數，這個心算法稱為「＿＿＿＿」（請輸入中文或英文名稱）。',
      options: null,
      correctAnswer: ['72法則', '72 法則', '七二法則', 'Rule of 72'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '這個經典估算工具稱為 **72 法則（Rule of 72）**，能幫助你在 3 秒內比較不同報酬率的複利威力。',
      sortOrder: 4,
    },
    {
      id: '55555555-5555-4555-8555-555555555505',
      lessonId: SEED_IDS.lessons.compL1,
      type: 'numeric',
      promptMd: '數值題：若你現在單筆投入本金 **100,000 元**，年化報酬率為 **10%**（每年複利一次），請問 **2 年後**的期末總金額為多少元？',
      options: null,
      correctAnswer: 121000,
      numericTolerance: 10,
      numericUnit: '元',
      explanationMd:
        '套用複利公式：$FV = 100,000 \\times (1 + 0.10)^2 = 100,000 \\times 1.21 = 121,000$ 元（比單利的 120,000 元多了第 2 年的利滾利 1,000 元）。',
      sortOrder: 5,
    },

    // --- Lesson 2: DCA ---
    {
      id: '55555555-5555-4555-8555-555555555506',
      lessonId: SEED_IDS.lessons.compL2,
      type: 'single_choice',
      promptMd: '當市場處於短中期下跌時，堅持執行「定期定額（DCA）」的投資人會發生什麼事？',
      options: [
        { id: 'a', label: '相同的扣款金額能買到更多單位數，進而拉低平均成本' },
        { id: 'b', label: '定期定額保證絕對不會出現帳面虧損' },
        { id: 'c', label: '應該立刻停止扣款，等市場漲回歷史新高再買' },
        { id: 'd', label: '每月投入金額必須翻倍才有效' },
      ],
      correctAnswer: 'a',
      numericTolerance: null,
      numericUnit: null,
      explanationMd:
        '價格下跌時，固定金額可以累積較多股數/單位數；未來市場反彈時，低檔累積的部位會加速推升整體報酬（微笑曲線效應）。',
      sortOrder: 1,
    },
    {
      id: '55555555-5555-4555-8555-555555555507',
      lessonId: SEED_IDS.lessons.compL2,
      type: 'numeric',
      promptMd: '數值題：若你每月固定投入 **10,000 元**，持續投入 **10 年**，請問光是「累積投入總本金」（不含收益）共為多少萬元？',
      options: null,
      correctAnswer: 120,
      numericTolerance: 0.1,
      numericUnit: '萬元',
      explanationMd: '每年投入 $10,000 \\times 12 = 12$ 萬元，持續 10 年共投入 $12 \\times 10 = 120$ 萬元。',
      sortOrder: 2,
    },

    // --- Lesson 3: Inflation ---
    {
      id: '55555555-5555-4555-8555-555555555508',
      lessonId: SEED_IDS.lessons.compL3,
      type: 'numeric',
      promptMd: '數值題：若某投資組合的名目年化報酬率為 **6.5%**，當年通貨膨脹率為 **2.5%**，以近似公式估算「實質報酬率」約為多少 %？',
      options: null,
      correctAnswer: 4,
      numericTolerance: 0.2,
      numericUnit: '%',
      explanationMd: '近似實質報酬率 $r_{\\text{實質}} \\approx 6.5\\% - 2.5\\% = 4.0\\%$（以費雪方程式精確計算為 $\\frac{1.065}{1.025}-1 \\approx 3.90\\%$，兩者皆在容許誤差內）。',
      sortOrder: 1,
    },

    // --- Lesson 4: Break-Even Point (All 5 question types!) ---
    {
      id: '55555555-5555-4555-8555-555555555509',
      lessonId: SEED_IDS.lessons.priceL1,
      type: 'single_choice',
      promptMd: '在經營一間咖啡廳時，下列哪一項最屬於**固定成本（Fixed Cost）**？',
      options: [
        { id: 'a', label: '每杯咖啡消耗的咖啡豆與鮮奶' },
        { id: 'b', label: '每月固定支付的店面租金' },
        { id: 'c', label: '每賣出一杯外帶飲料附贈的紙杯與吸管' },
        { id: 'd', label: '每筆刷卡交易被抽成的 2% 金流手續費' },
      ],
      correctAnswer: 'b',
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '店面租金不會因為這個月多賣或少賣 100 杯咖啡而改變，因此屬於典型的固定成本。',
      sortOrder: 1,
    },
    {
      id: '55555555-5555-4555-8555-555555555510',
      lessonId: SEED_IDS.lessons.priceL1,
      type: 'multi_choice',
      promptMd: '如果想**降低損益兩平銷量（更快開始賺錢）**，企業可以採取哪些有效措施？（複選）',
      options: [
        { id: 'a', label: '重新談判店租或精簡固定開銷，降低固定成本 FC' },
        { id: 'b', label: '透過大量採購降低原料單價，壓低單位變動成本 VC' },
        { id: 'c', label: '提升產品附加價值以適度提高售價 P' },
        { id: 'd', label: '在成本不變的情況下全面打 7 折促銷' },
      ],
      correctAnswer: ['a', 'b', 'c'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd:
        '由公式 $BEP = \\frac{FC}{P - VC}$ 可知：縮小分子 $FC$ 或擴大單位邊際貢獻 $(P - VC)$ 都能有效降低損益兩平點。全面打折會壓縮邊際貢獻，反而拉高損益兩平銷量。',
      sortOrder: 2,
    },
    {
      id: '55555555-5555-4555-8555-555555555511',
      lessonId: SEED_IDS.lessons.priceL1,
      type: 'true_false',
      promptMd: '是非題：只要產品的售價高於單位變動成本（$P > VC$），代表第一件賣出去就立刻整體獲利。',
      options: null,
      correctAnswer: false,
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '錯誤！$P > VC$ 只代表單位邊際貢獻為正，你還必須賣出足夠數量來填平「固定成本 $FC$」，超過損益兩平點後才會開始整體獲利。',
      sortOrder: 3,
    },
    {
      id: '55555555-5555-4555-8555-555555555512',
      lessonId: SEED_IDS.lessons.priceL1,
      type: 'fill_blank',
      promptMd: '填空題：售價減去單位變動成本（$P - VC$），代表每賣出一單位可用來分攤固定成本並創造利潤的金額，稱為單位「＿＿＿＿」。',
      options: null,
      correctAnswer: ['邊際貢獻', '貢獻毛益', 'Contribution Margin'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '售價減去單位變動成本稱為**單位邊際貢獻（Contribution Margin）**，它是計算損益兩平點的分母核心。',
      sortOrder: 4,
    },
    {
      id: '55555555-5555-4555-8555-555555555513',
      lessonId: SEED_IDS.lessons.priceL1,
      type: 'numeric',
      promptMd: '數值題：某咖啡店每月固定成本為 **120,000 元**，咖啡每杯售價 **145 元**，單位變動成本 **45 元**。請問每月需賣出多少杯才能達到損益兩平？',
      options: null,
      correctAnswer: 1200,
      numericTolerance: 1,
      numericUnit: '杯',
      explanationMd: '單位邊際貢獻 $= 145 - 45 = 100$ 元；損益兩平銷量 $BEP = \\frac{120,000}{100} = 1,200$ 杯。',
      sortOrder: 5,
    },

    // --- Lesson 5: Pricing Leverage ---
    {
      id: '55555555-5555-4555-8555-555555555514',
      lessonId: SEED_IDS.lessons.priceL2,
      type: 'numeric',
      promptMd: '數值題：若原本售價 500 元、變動成本 250 元、固定成本 180,000 元、銷量 1,000 件。現在售價提高 10% 至 **550 元**且銷量維持 1,000 件，新的月淨利為多少元？',
      options: null,
      correctAnswer: 120000,
      numericTolerance: 10,
      numericUnit: '元',
      explanationMd: '新淨利 $= (550 - 250) \\times 1,000 - 180,000 = 300,000 - 180,000 = 120,000$ 元（比原先 70,000 元大增 50,000 元！）。',
      sortOrder: 1,
    },

    // --- Lesson 6: Financial Ratios (All 5 question types!) ---
    {
      id: '55555555-5555-4555-8555-555555555515',
      lessonId: SEED_IDS.lessons.stmtL1,
      type: 'single_choice',
      promptMd: '下列哪一項指標最能直接反映「公司幫股東運用自有資金賺錢的效率」？',
      options: [
        { id: 'a', label: '流動比率（Current Ratio）' },
        { id: 'b', label: '股東權益報酬率（ROE）' },
        { id: 'c', label: '營業收入成長率' },
        { id: 'd', label: '存貨周轉天數' },
      ],
      correctAnswer: 'b',
      numericTolerance: null,
      numericUnit: null,
      explanationMd: 'ROE（Return on Equity）$= \\frac{\\text{稅後淨利}}{\\text{股東權益}}$，直接反映每一元股東自有資金創造多少稅後盈餘。',
      sortOrder: 1,
    },
    {
      id: '55555555-5555-4555-8555-555555555516',
      lessonId: SEED_IDS.lessons.stmtL1,
      type: 'multi_choice',
      promptMd: '根據「杜邦分析（DuPont Analysis）」，ROE 可以拆解為哪三個比率的乘積？（複選）',
      options: [
        { id: 'a', label: '淨利率（稅後淨利 / 營收）' },
        { id: 'b', label: '總資產周轉率（營收 / 總資產）' },
        { id: 'c', label: '權益乘數（總資產 / 股東權益）' },
        { id: 'd', label: '流動比率（流動資產 / 流動負債）' },
      ],
      correctAnswer: ['a', 'b', 'c'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '杜邦分析拆解為：**淨利率 × 總資產周轉率 × 權益乘數**，分別對應獲利能力、營運效率與財務槓桿。',
      sortOrder: 2,
    },
    {
      id: '55555555-5555-4555-8555-555555555517',
      lessonId: SEED_IDS.lessons.stmtL1,
      type: 'true_false',
      promptMd: '是非題：兩家公司 ROE 同樣都是 20%，代表它們的財務風險一定完全相同。',
      options: null,
      correctAnswer: false,
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '錯誤！一家公司可能是靠高毛利與低負債做到 20% ROE，另一家則可能是靠極高舉債槓桿（高權益乘數）撐出 20% ROE，兩者風險截然不同。',
      sortOrder: 3,
    },
    {
      id: '55555555-5555-4555-8555-555555555518',
      lessonId: SEED_IDS.lessons.stmtL1,
      type: 'fill_blank',
      promptMd: '填空題：將 ROE 拆解為「淨利率 × 總資產周轉率 × 權益乘數」的經典分析架構稱為「＿＿＿＿分析」。',
      options: null,
      correctAnswer: ['杜邦', '杜邦分析', 'DuPont'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '此拆解方法由美國杜邦公司提出，稱為**杜邦分析（DuPont Analysis）**。',
      sortOrder: 4,
    },
    {
      id: '55555555-5555-4555-8555-555555555519',
      lessonId: SEED_IDS.lessons.stmtL1,
      type: 'numeric',
      promptMd: '數值題：某公司年度營業收入為 **1,000 百萬元**，營業成本為 **580 百萬元**，稅後淨利為 **150 百萬元**，股東權益為 **750 百萬元**。請問該公司的 **ROE** 為多少 %？',
      options: null,
      correctAnswer: 20,
      numericTolerance: 0.1,
      numericUnit: '%',
      explanationMd: '$\\text{ROE} = \\frac{150}{750} \\times 100\\% = 20\\%$（同時毛利率為 $\\frac{1000-580}{1000}=42\\%$）。',
      sortOrder: 5,
    },

    // --- Lesson 7: Liquidity ---
    {
      id: '55555555-5555-4555-8555-555555555520',
      lessonId: SEED_IDS.lessons.stmtL2,
      type: 'numeric',
      promptMd: '數值題：某公司流動資產為 **420 百萬元**，流動負債為 **200 百萬元**，請問其**流動比率**為多少倍？',
      options: null,
      correctAnswer: 2.1,
      numericTolerance: 0.05,
      numericUnit: '倍',
      explanationMd: '$\\text{流動比率} = \\frac{420}{200} = 2.1$ 倍，高於一般 1.5 倍的安全門檻，代表短期償債緩衝充裕。',
      sortOrder: 1,
    },

    // --- Lesson 8: KPI ---
    {
      id: '55555555-5555-4555-8555-555555555521',
      lessonId: SEED_IDS.lessons.kpiL1,
      type: 'numeric',
      promptMd: '數值題：若「流量、轉換率、客單價」三個乘數各自提升 **10%**，在購買頻次不變的情況下，總營收總共會成長多少 %？（四捨五入至小數點後一位）',
      options: null,
      correctAnswer: 33.1,
      numericTolerance: 0.2,
      numericUnit: '%',
      explanationMd: '$1.1 \\times 1.1 \\times 1.1 = 1.331$，因此總營收成長了 **33.1%**（高於單純相加的 30%）。',
      sortOrder: 1,
    },
  ];

  return { domains, courses, chapters, lessons, questions };
}
