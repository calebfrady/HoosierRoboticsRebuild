/**
 * Brand illustration library (Brand Kit §06). One editorial style, one accent per scene.
 * Files live in public/images/scenes/<id>.svg: the website illustration set (transparent variant, vector, no embedded rasters).
 * Ids follow the kit's board numbering; the index in the delivery zip lists scenes in the same order.
 * Alt text describes the scene; headings and dates stay as live HTML, never baked into art.
 */
export type Scene = { id: string; title: string; alt: string; width: number; height: number };

const S = (id: string, title: string, alt: string, width: number, height: number): Scene => ({ id, title, alt, width, height });

export const scenes: Record<string, Scene> = Object.fromEntries(
  [
    S('1-1', 'Checkout at the counter', 'A teacher receives an orange equipment case from a librarian at a lending counter.', 748, 329),
    S('1-2', 'Browsing the shelves', 'A student reaches for an orange bin on shelves of labeled equipment boxes.', 746, 329),
    S('1-3', 'Unboxing in class', 'A teacher and three students open a kit case with a small robot at a classroom table.', 748, 343),
    S('1-4', 'Delivered to your school', 'A courier wheels boxes from a delivery van toward a school building.', 746, 343),
    S('1-5', 'Everything in its place', 'A teacher checks a packed equipment case against a clipboard checklist.', 748, 300),
    S('2-1', 'Arrival day', 'Students with backpacks step off a school bus beside a construction crane.', 761, 337),
    S('2-2', 'Buoyant Boats', 'Three students watch a small yellow boat float in a water tank.', 760, 337),
    S('2-3', 'Wind Tube', 'Students watch a paper plane float inside a tall clear wind tube.', 761, 325),
    S('2-4', 'Meet an engineer', 'An engineer with a badge points to a ship diagram for two students.', 760, 325),
    S('2-5', 'Solar Ovens', 'Two students open a solar oven under a bright sun.', 761, 334),
    S('3-1', 'Code it', 'Two campers write code on a laptop.', 750, 325),
    S('3-2', 'Build it', 'Two campers assemble a wheeled robot.', 750, 325),
    S('3-3', 'Launch it', 'A camper launches a model rocket.', 750, 322),
    S('3-4', 'Show it', 'Campers demonstrate a robot to visiting family.', 750, 322),
    S('3-5', 'Morning drop-off', 'A parent waves to a camper boarding a bus.', 750, 326),
    S('4-1', 'Presenting the project', 'A student presents a tri-fold science fair board.', 747, 328),
    S('4-2', 'Running the experiment', 'A student in safety glasses pipettes liquid into test tubes.', 746, 328),
    S('4-3', 'Showing the data', 'A student presents bar charts on a laptop and screen.', 747, 311),
    S('4-4', 'Award moment', 'A student receives a red award ribbon.', 746, 311),
    S('4-5', 'Research time', 'A student reads at a laptop beside a stack of books.', 747, 327),
    S('5-1', 'Plan', 'A student sketches a truss bridge design next to a laptop.', 750, 323),
    S('5-2', 'Build', 'Two students in safety glasses assemble a truss bridge model.', 748, 323),
    S('5-3', 'Test', 'A student in safety glasses records a bridge model under a load-testing press.', 750, 325),
    S('5-4', 'Improve', 'Two students revise a bridge design on a laptop.', 748, 325),
    S('5-5', 'Present', 'A student presents a bridge design to a seated audience.', 750, 326),
    S('6-1', 'The monthly read', 'A reader opens the newsletter on a laptop.', 745, 326),
    S('6-2', 'Writing the issue', 'An editor drafts a newsletter featuring a robot.', 744, 326),
    S('6-3', 'Sent to families', 'A parent reads the newsletter on a laptop.', 745, 321),
    S('6-4', 'Shared at home', 'Someone points to an envelope icon on a screen.', 744, 321),
    S('6-5', 'In your inbox', 'A notification bell pops up above a laptop.', 745, 320),
    S('7-1', 'Working with a mentor', 'A student with a backpack follows a path of STEM icons.', 749, 323),
    S('7-2', 'First-day welcome', 'A mentor with a badge guides an intern at a lab bench.', 748, 323),
    S('7-3', 'Hands-on in the lab', 'An intern works through a checklist at a laptop.', 749, 324),
    S('7-4', 'The scholarship path', 'A graduate in cap and gown holds a diploma.', 748, 324),
    S('7-5', 'Presenting the work', 'An intern presents a completed checklist.', 749, 323),
  ].map((s) => [s.id, s]),
);

export function scene(id: string): Scene {
  const s = scenes[id];
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
}
