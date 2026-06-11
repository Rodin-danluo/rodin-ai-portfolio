# ParticleFluidTrail 使用方式

这是一个 Next.js / React 客户端组件，依赖：

```bash
npm install gsap @gsap/react
```

在 `app/layout.jsx` 或某个页面组件中使用：

```jsx
import ParticleFluidTrail from "./components/ParticleFluidTrail";

export default function Page() {
  return (
    <main style={{ position: "relative", minHeight: "100vh" }}>
      <ParticleFluidTrail />
      <section style={{ position: "relative", zIndex: 1 }}>
        Rodin OS content
      </section>
    </main>
  );
}
```

组件内部使用 `useGSAP` 绑定动画，并在 cleanup 中移除 `gsap.ticker`、`resize`、`pointermove` 等监听。
