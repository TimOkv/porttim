import { useState, useEffect } from "react";
import { ArrowRight, RotateCcw, Waypoints, Eye } from "lucide-react";
import { studio } from "@/data/projects";
import s from "./flow.module.css";

type Story = keyof typeof studio.flow;
export function useFlow(id: Story) {
  const [active, toggle] = useState(false);
  useEffect(() => {
    if (!active) return;
    const project = document.getElementById(id);
    const close = () => toggle(false);
    project?.addEventListener("portfolio-preview", close);
    return () => project?.removeEventListener("portfolio-preview", close);
  }, [active, id]);
  const label = active ? studio.show : studio.explain;
  return {
    active,
    control: (
      <button
        type="button"
        className={s.trigger}
        aria-expanded={active}
        aria-controls={"flow-" + id}
        data-interactive
        onClick={() => toggle(!active)}
      >
        {active ? <Eye size={18} /> : <Waypoints size={18} />} {label}
      </button>
    ),
    diagram: (
      <div id={"flow-" + id} hidden={!active} className={s.wrapper}>
        {active && <Diagram id={id} />}
      </div>
    ),
  };
}

function Diagram({ id }: { id: Story }) {
  const [step, select] = useState(0);
  const path = studio.flow[id];
  const last = step === path.length - 1;
  return (
    <div className={s.diagram}>
      <div className={s.path}>
        {path.map(([title], index) => (
          <button
            key={title}
            aria-pressed={step === index}
            data-past={step > index}
            onClick={() => select(index)}
          >
            <span />
            <b>{title}</b>
          </button>
        ))}
      </div>
      <div className={s.body} role="status">
        <p key={step}>{path[step][1]}</p>
      </div>
      <button className={s.next} onClick={() => select(last ? 0 : step + 1)}>
        {last ? studio.again : studio.next}
        {last ? <RotateCcw size={19} /> : <ArrowRight size={20} />}
      </button>
    </div>
  );
}
