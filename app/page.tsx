"use client";

import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  CirclePlus,
  Clock3,
  Compass,
  Eye,
  Feather,
  Flame,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Lightbulb,
  Menu,
  MessageCircle,
  MoreHorizontal,
  PenLine,
  Plus,
  Search,
  Send,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
  WandSparkles,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

const initialIdeas = [
  { id: 1, title: "普通女孩如何用 3 个习惯找回生活掌控感", tag: "成长", heat: 96, saved: true },
  { id: 2, title: "我把下班后的 2 小时过成了理想生活", tag: "生活方式", heat: 92, saved: false },
  { id: 3, title: "停止精神内耗后，我的生活发生了什么？", tag: "情绪", heat: 88, saved: false },
  { id: 4, title: "低成本提升幸福感的 12 件小事", tag: "清单", heat: 84, saved: true },
];

const calendar = [
  { day: "22", weekday: "周三", status: "已发布", title: "周末一个人充电指南", color: "coral" },
  { day: "23", weekday: "周四", status: "已发布", title: "我的早起仪式感清单", color: "amber" },
  { day: "24", weekday: "今天", status: "待发布", title: "下班后的两小时", color: "mint" },
  { day: "25", weekday: "周六", status: "草稿", title: "停止精神内耗", color: "lavender" },
  { day: "26", weekday: "周日", status: "待规划", title: "添加内容", color: "blank" },
];

const generatedCopy = {
  title: "下班后的 2 小时，才是生活真正的开始 ✨",
  body: "以前总觉得下班回家只想躺着，后来我试着把晚上的时间切成几个小小的「生活切片」：\n\n18:30 好好吃一顿晚饭\n19:15 出门散步，让大脑换个频道\n20:00 学一点真正感兴趣的东西\n21:00 洗澡、护肤、读几页书\n\n不用把每一分钟都塞满。留一点时间给自己，日子会慢慢长出喜欢的样子。\n\n你下班后最喜欢做什么？",
};

export default function Home() {
  const [activeNav, setActiveNav] = useState("总览");
  const [ideas, setIdeas] = useState(initialIdeas);
  const [tone, setTone] = useState("松弛治愈");
  const [generated, setGenerated] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [selectedDay, setSelectedDay] = useState("24");

  const progress = useMemo(() => Math.round((ideas.filter((i) => i.saved).length / ideas.length) * 100), [ideas]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function generate() {
    setGenerated(true);
    notify("笔记初稿已生成");
  }

  const navItems = [
    { label: "总览", icon: LayoutGrid },
    { label: "选题灵感", icon: Lightbulb },
    { label: "笔记创作", icon: PenLine },
    { label: "发布日历", icon: CalendarDays },
    { label: "数据复盘", icon: BarChart3 },
  ];

  return (
    <main className="shell">
      {toast && <div className="toast"><Check size={17} />{toast}</div>}

      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Feather size={19} /></div>
          <div>
            <strong>红薯生长局</strong>
            <span>内容，让热爱发生</span>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)} aria-label="关闭菜单"><X /></button>
        </div>

        <div className="account-card">
          <div className="avatar">慢</div>
          <div className="account-text">
            <strong>慢慢生活家</strong>
            <span>生活方式 · 12.8k 粉丝</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activeNav === label ? "active" : ""}
              onClick={() => { setActiveNav(label); setMobileMenu(false); notify(`已切换到「${label}」`); }}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "笔记创作" && <i>3</i>}
            </button>
          ))}
        </nav>

        <div className="growth-card">
          <div className="tiny-flower">✦</div>
          <span>本周成长进度</span>
          <strong>{progress}%</strong>
          <div className="progress"><i style={{ width: `${progress}%` }} /></div>
          <p>再完成 2 篇笔记，保持住节奏！</p>
        </div>

        <div className="sidebar-user">
          <div className="mini-avatar">林</div>
          <div><strong>林小满</strong><span>创作者计划 · Pro</span></div>
          <MoreHorizontal size={18} />
        </div>
      </aside>

      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="关闭菜单" />}

      <section className="content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)}><Menu /></button>
          <div className="crumb">
            <span>{activeNav}</span>
            <b>7 月 24 日，星期五</b>
          </div>
          <div className="header-actions">
            <label className="search"><Search size={17} /><input placeholder="搜索笔记、灵感..." /></label>
            <button className="icon-button"><Clock3 size={19} /></button>
            <button className="new-note" onClick={() => { setGenerated(false); notify("已新建一篇空白笔记"); }}><Plus size={17} />新建笔记</button>
          </div>
        </header>

        <div className="workspace">
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow"><Sparkles size={14} /> FRIDAY, JUL 24</span>
              <h1>早上好，小满。<br /><em>今天也写点有生命力的东西吧。</em></h1>
              <p>持续分享真实、有用、让人心里一亮的内容。</p>
              <div className="hero-actions">
                <button onClick={() => document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" })}><WandSparkles size={17} />开始创作</button>
                <button className="ghost" onClick={() => notify("灵感库已为你刷新")}><Compass size={17} />逛逛灵感库</button>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="sun" />
              <div className="poster">
                <span>把日子</span>
                <strong>过成<br />喜欢的样子</strong>
                <i>✿</i>
              </div>
              <div className="leaf leaf-one" />
              <div className="leaf leaf-two" />
              <div className="spark">✦</div>
            </div>
          </section>

          <section className="metrics">
            <article>
              <div className="metric-icon rose"><Eye /></div>
              <div><span>本周曝光</span><strong>24.8<small>万</small></strong></div>
              <b className="up"><TrendingUp size={13} />18.6%</b>
            </article>
            <article>
              <div className="metric-icon peach"><Heart /></div>
              <div><span>新增互动</span><strong>3,286</strong></div>
              <b className="up"><TrendingUp size={13} />12.4%</b>
            </article>
            <article>
              <div className="metric-icon lime"><UserRound /></div>
              <div><span>净增粉丝</span><strong>864</strong></div>
              <b className="up"><TrendingUp size={13} />24.1%</b>
            </article>
            <article>
              <div className="metric-icon violet"><PenLine /></div>
              <div><span>内容完成</span><strong>5<small> / 7 篇</small></strong></div>
              <b className="neutral">节奏良好</b>
            </article>
          </section>

          <div className="grid">
            <section className="panel inspiration">
              <div className="panel-head">
                <div><span className="section-kicker">IDEA RADAR</span><h2>今日灵感雷达</h2></div>
                <button onClick={() => notify("已更新 4 个热门选题")}>换一批 <ArrowUpRight size={15} /></button>
              </div>
              <p className="panel-subtitle">根据你的账号定位，为你挑选的高潜选题</p>
              <div className="idea-list">
                {ideas.map((idea, index) => (
                  <article key={idea.id}>
                    <span className="idea-number">0{index + 1}</span>
                    <div className="idea-main">
                      <div><i>{idea.tag}</i><b><Flame size={12} />热度 {idea.heat}</b></div>
                      <h3>{idea.title}</h3>
                    </div>
                    <button
                      className={idea.saved ? "saved" : ""}
                      onClick={() => setIdeas((old) => old.map((item) => item.id === idea.id ? { ...item, saved: !item.saved } : item))}
                      aria-label="收藏选题"
                    ><Star size={17} fill={idea.saved ? "currentColor" : "none"} /></button>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel calendar-panel">
              <div className="panel-head">
                <div><span className="section-kicker">CONTENT PLAN</span><h2>本周发布节奏</h2></div>
                <button onClick={() => notify("已打开完整日历")}>查看日历 <ArrowUpRight size={15} /></button>
              </div>
              <p className="panel-subtitle">稳定更新，比偶尔爆发更重要</p>
              <div className="calendar-strip">
                {calendar.map((item) => (
                  <button key={item.day} onClick={() => setSelectedDay(item.day)} className={selectedDay === item.day ? "selected" : ""}>
                    <span>{item.weekday}</span>
                    <strong>{item.day}</strong>
                    <i className={item.color} />
                    <b>{item.status}</b>
                    <small>{item.title}</small>
                  </button>
                ))}
              </div>
              <div className="rhythm">
                <span><Check size={14} />本周已完成 3 篇</span>
                <div><i /><i /><i /><i className="empty" /><i className="empty" /><i className="empty" /><i className="empty" /></div>
                <b>43%</b>
              </div>
            </section>
          </div>

          <section className="studio panel" id="studio">
            <div className="studio-intro">
              <span className="section-kicker">QUICK CREATE</span>
              <h2>把一个念头，长成一篇好笔记</h2>
              <p>输入简单想法，帮你整理成有情绪、有价值、有人味的内容。</p>
              <div className="tone-label">选择表达语气</div>
              <div className="tone-switch">
                {["松弛治愈", "真诚朋友", "干货清单"].map((item) => (
                  <button key={item} className={tone === item ? "active" : ""} onClick={() => setTone(item)}>{item}</button>
                ))}
              </div>
              <button className="generate" onClick={generate}><Sparkles size={17} />帮我生成笔记</button>
            </div>

            <div className="composer">
              <div className="composer-top">
                <span>笔记草稿</span><b>{generated ? "已自动保存" : "等待灵感"}</b>
              </div>
              <textarea
                defaultValue={generated ? generatedCopy.title : "下班后的两小时，可以怎么过？"}
                key={generated ? "generated-title" : "starter-title"}
                className="title-input"
                aria-label="笔记标题"
              />
              <textarea
                defaultValue={generated ? generatedCopy.body : "写下你的想法、经历或想分享的内容……\n\n比如：我想分享下班后恢复能量的几个小习惯。"}
                key={generated ? "generated-body" : "starter-body"}
                className="body-input"
                aria-label="笔记正文"
              />
              <div className="composer-bottom">
                <div><button><ImageIcon size={17} />添加图片</button><button># 添加话题</button></div>
                <span>{generated ? "238" : "46"} 字</span>
              </div>
            </div>

            <div className="phone-preview">
              <div className="phone">
                <div className="phone-top"><span>9:41</span><i /></div>
                <div className="note-image">
                  <span>下班以后</span>
                  <strong>把时间<br />还给自己</strong>
                  <small>慢慢生活家</small>
                  <i>✦</i>
                </div>
                <div className="note-copy">
                  <strong>{generated ? generatedCopy.title : "下班后的 2 小时，才是生活真正的开始 ✨"}</strong>
                  <p>不用把每一分钟都塞满。留一点时间给自己，日子会慢慢长出喜欢的样子……</p>
                  <span>#下班后的生活 #自我成长 #生活方式</span>
                </div>
                <div className="phone-actions"><Heart size={15} /><MessageCircle size={15} /><Star size={15} /><Send size={15} /></div>
              </div>
              <span className="preview-label">实时预览</span>
            </div>
          </section>

          <footer>
            <div><span>红薯生长局</span><i>✦</i><span>让每一次分享，都有回响</span></div>
            <p>今日宜：真诚表达，轻盈创作。</p>
          </footer>
        </div>
      </section>
    </main>
  );
}
