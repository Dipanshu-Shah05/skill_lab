export interface SampleMaterial {
  id: string;
  title: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  content: string;
}

export const SAMPLE_MATERIALS: SampleMaterial[] = [
  {
    id: 'bio-atp',
    title: 'Cellular Respiration & ATP Production',
    category: 'Biology / Biochemistry',
    difficulty: 'medium',
    description: 'Glycolysis, the Krebs cycle, and oxidative phosphorylation in eukaryotic cells.',
    content: `Cellular respiration is the biochemical process through which eukaryotic cells convert biochemical energy from nutrients (primarily glucose) into adenosine triphosphate (ATP), releasing metabolic waste products like carbon dioxide and water.

The overall catabolic pathway consists of three successive stages:
1. Glycolysis: Occurs in the cytoplasm in both aerobic and anaerobic conditions. A single 6-carbon glucose molecule is cleaved into two 3-carbon pyruvate molecules. This stage yields a net gain of 2 ATP molecules (via substrate-level phosphorylation) and 2 NADH carrier molecules without requiring elemental oxygen.
2. The Citric Acid Cycle (Krebs Cycle): Occurs in the mitochondrial matrix. Before entering the cycle, pyruvate is decarboxylated into acetyl-CoA, releasing carbon dioxide. Acetyl-CoA combines with oxaloacetate to form citrate. Through progressive oxidation, the cycle produces 2 ATP (or GTP), 6 NADH, 2 FADH2, and releases carbon dioxide as a byproduct for every glucose molecule oxidized.
3. Oxidative Phosphorylation & the Electron Transport Chain (ETC): Located on the inner mitochondrial membrane (cristae). High-energy electrons donated by NADH and FADH2 traverse four protein complexes. As electrons transfer down the gradient to oxygen (the terminal electron acceptor), protons (H+) are pumped across the inner membrane into the intermembrane space, establishing an electrochemical proton gradient (proton-motive force).

Chemiosmosis occurs when these protons flow back into the mitochondrial matrix through ATP synthase, driving the rotary catalysis of ADP and inorganic phosphate into ATP. This final stage generates approximately 26 to 28 ATP molecules, accounting for roughly 90% of total cellular ATP yield during aerobic respiration. Cyanide and carbon monoxide act as potent metabolic poisons by inhibiting complex IV (cytochrome c oxidase), completely arresting the electron transport chain and halting aerobic ATP synthesis.`,
  },
  {
    id: 'econ-elasticity',
    title: 'Market Equilibrium & Price Elasticity',
    category: 'Microeconomics',
    difficulty: 'easy',
    description: 'Foundations of supply and demand curves, equilibrium price, and elasticity coefficients.',
    content: `In microeconomic market theory, the equilibrium price and quantity of a good are determined by the intersection of aggregate market demand and aggregate market supply. 

The Law of Demand states that, ceteris paribus (all other factors held constant), as the price of a good increases, the quantity demanded by consumers decreases. Conversely, the Law of Supply dictates that as market prices increase, producers are incentivized to supply a greater quantity of that good to maximize revenue. Market equilibrium occurs when the quantity supplied exactly equals the quantity demanded, eliminating any market surplus or shortage.

Price Elasticity of Demand (PED) measures the responsiveness or sensitivity of the quantity demanded of a good to a percentage change in its unit price. PED is calculated as the percentage change in quantity demanded divided by the percentage change in price.
- If PED > 1, demand is considered price elastic: consumers are highly responsive to price changes (e.g., non-essential luxury items, goods with abundant close substitutes).
- If PED < 1, demand is price inelastic: quantity demanded changes by a smaller percentage than the price change (e.g., life-saving medications, basic staple foodstuffs, gasoline).
- If PED = 1, demand is unit elastic.

Goods with inelastic demand allow suppliers to raise prices to increase total revenue, because the resulting percentage drop in quantity demanded is smaller than the percentage price hike. Conversely, for elastic goods, a price increase decreases total revenue because consumers readily switch to alternatives. Cross-price elasticity and income elasticity further determine whether goods are substitutes, complements, normal goods, or inferior goods.`,
  },
  {
    id: 'cs-deadlocks',
    title: 'Operating Systems: Deadlocks & Process Scheduling',
    category: 'Computer Science',
    difficulty: 'hard',
    description: 'Coffman deadlock conditions, resource allocation graphs, and preemptive scheduling.',
    content: `In modern multiprogrammed operating systems, concurrent processes compete for finite hardware and software resources. A deadlock is a system state in which a set of concurrent processes are permanently blocked because each process holds at least one shared resource and is waiting to acquire another resource held by another process in the same set.

According to the Coffman criteria, a deadlock can arise if and only if four structural conditions hold simultaneously in the system:
1. Mutual Exclusion: At least one resource must be held in a non-shareable mode (only one process can utilize the resource at any given instant).
2. Hold and Wait: A process must be currently holding at least one resource and actively waiting to acquire additional resources held by other processes.
3. No Preemption: Resources cannot be forcibly seized from a process; a resource can only be released voluntarily by the process holding it after task completion.
4. Circular Wait: A closed chain of processes exists such that Process P0 waits for a resource held by P1, P1 waits for P2, and Pn waits for a resource held by P0.

Operating systems utilize three primary strategies for handling deadlocks:
- Deadlock Prevention: Eliminating at least one of the four Coffman conditions by system design (e.g., enforcing global numerical ordering on all resource acquisitions to eliminate circular wait).
- Deadlock Avoidance: Requiring processes to declare their maximum future resource claims in advance. Algorithms like Dijkstra's Banker's Algorithm dynamically evaluate system safety states before granting resource allocation requests, ensuring the system never enters an unsafe state that could trigger deadlock.
- Deadlock Detection and Recovery: Allowing deadlocks to occur, periodically executing cycle-detection algorithms on the Resource Allocation Graph (RAG), and recovering via process termination or selective resource preemption with checkpoint rollback.`,
  },
  {
    id: 'psych-memory',
    title: 'Working Memory Model & Cognitive Load',
    category: 'Cognitive Psychology',
    difficulty: 'medium',
    description: 'Baddeley & Hitch working memory architecture, phonological loop, and cognitive overload.',
    content: `The Working Memory Model, proposed by Alan Baddeley and Graham Hitch in 1974, replaced the simplistic unitary short-term memory store of the Atkinson-Shiffrin model with a dynamic, multi-component active processing system.

The model is partitioned into four primary subcomponents:
1. Central Executive: The attentional control center with limited capacity. It directs cognitive focus, coordinates the subordinate slave systems, switches retrieval strategies, and suppresses irrelevant distractions, but cannot store information directly.
2. Phonological Loop: Manages verbal and auditory information. It comprises two sub-parts: the phonological store ('inner ear'), which passively retains speech-based sounds for 1-2 seconds, and the articulatory rehearsal process ('inner voice'), which silently repeats verbal sequences to prevent decay through subvocal repetition.
3. Visuospatial Sketchpad: The 'inner eye' responsible for temporarily storing and manipulating visual images and spatial relationships (e.g., navigating a mental map or rotating a geometric shape).
4. Episodic Buffer: Added by Baddeley in 2000, this limited-capacity temporary store integrates multimodal information across the phonological loop, visuospatial sketchpad, and long-term memory into cohesive, chronologically sequenced representations (episodes).

Cognitive Load Theory (Sweller) builds on working memory constraints, positing that human working memory can hold only 4-7 cognitive chunks simultaneously. High extraneous cognitive load caused by poorly organized study materials competes for working memory bandwidth, impairing schema construction and long-term memory consolidation.`,
  },
];
