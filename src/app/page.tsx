import Link from "next/link";
import { AlmatyCityScene } from "@/components/almaty-city-scene";

const phases = [
  { id: "P0", title: "3D-фундамент", detail: "Перенос и запуск 3D-модели Алматы", status: "В работе" },
  { id: "P1", title: "GIS и дорожная сеть", detail: "PostGIS, геослои и топологически корректные дороги", status: "Запланировано" },
  { id: "P2", title: "Транспортная симуляция", detail: "Eclipse SUMO, Python worker, машины и светофоры", status: "Запланировано" },
  { id: "P3", title: "GIS Studio", detail: "Редактирование объектов, слоёв и наборов данных", status: "Запланировано" },
  { id: "P4", title: "Цифровой двойник", detail: "Сценарии, метрики и городская аналитика", status: "Запланировано" }
];

export default function Home() {
  return <main className="shell">
    <header className="topbar"><Link className="brand" href="/">3D <span>ALMATY</span></Link><span className="status"><i /> P0 · 3D-фундамент</span></header>
    <section className="hero"><p className="eyebrow">URBAN DIGITAL TWIN</p><h1>Алматы в <em>трёх измерениях.</em></h1><p className="lead">Интерактивная модель города, геопространственные данные и транспортная симуляция в единой платформе.</p><div className="hero-meta"><span>43.2389° N</span><span>76.8897° E</span><span>Казахстан</span></div></section>
    <section className="city-model" aria-labelledby="city-model-title">
      <div className="section-heading"><div><p className="eyebrow">3D CITY MODEL</p><h2 id="city-model-title">Алматы · интерактивная модель</h2></div><span className="muted">OpenStreetMap + Terrain</span></div>
      <AlmatyCityScene />
      <p className="model-credits">Данные зданий, улиц и объектов: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© участники OpenStreetMap</a> (ODbL). Рельеф: Terrain Tiles / SRTM. Модель визуализирована с условным масштабированием высот и внешнего кольца; не предназначена для измерений и маршрутизации.</p>
    </section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">ROADMAP</p><h2>План разработки</h2></div><span className="muted">5 этапов</span></div>
      <div className="phases">{phases.map(p => <article className="phase" key={p.id}><span className="phase-id">{p.id}</span><div className="phase-copy"><h3>{p.title}</h3><p>{p.detail}</p></div><span className={p.id === "P0" ? "phase-status active" : "phase-status"}>{p.status}</span></article>)}</div>
    </section><footer><span>3D ALMATY</span><span>Foundation · 2026</span></footer>
  </main>;
}
