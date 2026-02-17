
export function generateArtifactStory(artifact: {
    title: string;
    creator?: string | null;
    year?: number | null;
    period?: string | null;
    culture?: string | null;
    description: string;
}) {
    const creators = artifact.creator || "an unknown artisan";
    const era = artifact.period ? `during the ${artifact.period}` : artifact.year ? `around ${artifact.year}` : "in a bygone era";
    const origin = artifact.culture ? `originating from the ${artifact.culture} tradition` : "";

    const intros = [
        `This remarkable piece, "${artifact.title}", was forged ${era}, ${origin}.`,
        `Steeped in history, "${artifact.title}" emerges from the hands of ${creators} ${era}.`,
        `A testament to ${artifact.culture || "ancient"} craftsmanship, this object tells a story of survival.`,
        `Echoing the artistic sensibilities of the ${artifact.period || "past"}, "${artifact.title}" stands as a preserved relic.`
    ];

    const bodies = [
        `It reflects a time when attention to detail was paramount. The ${artifact.culture || "historic"} influence is evident in its form.`,
        `Surviving through the ages, it carries the weight of its provenance, a silent witness to history.`,
        `More than just an object, it is a bridge to the ${artifact.period || "past"}, offering a glimpse into the lives of those who came before.`,
        `Preserved with care, it allows us to touch the legacy of ${creators}, ensuring their work endures.`
    ];

    const conclusions = [
        `Today, it seeks a new custodian to continue its journey and preserve its legacy for future generations.`,
        `As it passes to new hands, its story continues to unfold, adding another chapter to its rich history.`,
        `Owning this artifact is not just possession; it is stewardship of a unique slice of cultural heritage.`,
        `A rare opportunity to own a piece of history that has withstood the test of time.`
    ];

    // Simple random selection for variety
    const intro = intros[Math.floor(Math.random() * intros.length)];
    const body = bodies[Math.floor(Math.random() * bodies.length)];
    const conclusion = conclusions[Math.floor(Math.random() * conclusions.length)];

    return `${intro} ${body} ${conclusion}`;
}
