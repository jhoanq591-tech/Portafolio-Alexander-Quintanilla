import { BufferAttribute, BufferGeometry, DoubleSide, FrontSide, Matrix4, Mesh, MeshBasicMaterial, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// El modelo trae cientos de piezas sueltas y cada una cuesta una orden de dibujo.
// Aquí se unen: tres mallas para todo lo quieto y como mucho tres por cada pieza animada.
export type RoomMaterials = { lit: MeshBasicMaterial; glow: MeshBasicMaterial; outline: MeshBasicMaterial };
type Kind = keyof RoomMaterials;

export function mergeRoom(scene: Object3D): RoomMaterials {
  if (scene.userData.materials) return scene.userData.materials as RoomMaterials;

  const materials: RoomMaterials = {
    lit: new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), // se oscurece al apagar la luz
    glow: new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), // noche, pilotos y pantalla
    outline: new MeshBasicMaterial({ color: "#000000", side: FrontSide }),
  };

  scene.updateMatrixWorld(true);
  const animated = scene.children.filter((node) => node.name.startsWith("fx_") && !(node as Mesh).geometry?.attributes.position?.count);
  const isAnimated = new Set<Object3D>(scene.children.filter((node) => /^fx_[a-z]+\d*$/.test(node.name)));
  const containers: { target: Object3D; roots: Object3D[] }[] = [
    { target: scene, roots: scene.children.filter((node) => !isAnimated.has(node)) },
    ...[...new Set([...animated, ...isAnimated])].map((node) => ({ target: node, roots: [node] })),
  ];

  for (const { target, roots } of containers) {
    const meshes: Mesh[] = [];
    roots.forEach((root) => root.traverse((node) => { if (node instanceof Mesh) meshes.push(node); }));
    if (!meshes.length) continue;

    const toLocal = new Matrix4().copy(target.matrixWorld).invert();
    const buckets: Record<Kind, BufferGeometry[]> = { lit: [], glow: [], outline: [] };

    for (const mesh of meshes) {
      const source = mesh.material as MeshBasicMaterial;
      const kind: Kind = source.name.startsWith("Outline") ? "outline" : source.name.includes("_glow") ? "glow" : "lit";
      const matrix = new Matrix4().multiplyMatrices(toLocal, mesh.matrixWorld);
      const geometry = new BufferGeometry();
      const position = mesh.geometry.attributes.position.clone();
      position.applyMatrix4(matrix);
      geometry.setAttribute("position", position);
      const colors = new Float32Array(position.count * 3);
      for (let i = 0; i < position.count; i++) source.color.toArray(colors, i * 3);
      geometry.setAttribute("color", new BufferAttribute(colors, 3));
      geometry.setIndex(mesh.geometry.index ? mesh.geometry.index.clone() : [...Array(position.count).keys()]);
      buckets[kind].push(geometry);
    }

    meshes.forEach((mesh) => mesh.removeFromParent());

    for (const kind of Object.keys(buckets) as Kind[]) {
      if (!buckets[kind].length) continue;
      const merged = mergeGeometries(buckets[kind]);
      buckets[kind].forEach((geometry) => geometry.dispose());
      if (merged) target.add(new Mesh(merged, materials[kind]));
    }
  }

  scene.userData.materials = materials;
  return materials;
}
