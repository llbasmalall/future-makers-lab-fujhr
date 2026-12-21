import { projectImage } from "@/lib/content";

export function ProjectCard({
  project,
  index,
}: {
  project: { title: string; description: string; owner: string; category: string; image_key: string | null };
  index: number;
}) {
  const src = projectImage(project.image_key);
  return (
    <article
      className="group overflow-hidden rounded-3xl border border-border bg-card shadow-paper transition-transform hover:-translate-y-1 hover:rotate-0"
      style={{ rotate: `${index % 2 === 0 ? -0.6 : 0.6}deg` }}
    >
      <div className="relative overflow-hidden bg-primary">
        {src ? (
          <img
            src={src}
            alt={project.title}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center studs-gold text-7xl font-black text-gold">
            {project.title.slice(0, 1)}
          </div>
        )}
        <span className="absolute top-3 right-3 rounded-full bg-gold px-3 py-1 text-xs font-black text-gold-foreground">
          {project.category}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-xl text-primary">{project.title}</h3>
        <p className="mt-1 text-muted-foreground">{project.description}</p>
        {project.owner ? <p className="mt-3 text-sm font-bold">{project.owner}</p> : null}
      </div>
    </article>
  );
}
