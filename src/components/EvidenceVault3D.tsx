"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import type {
  AnalysisResult,
  AuthorityType,
  ClassifiedDocumentRecord,
  Decision,
  DocumentRecord,
} from "@/types/contextWar";

export interface EvidenceVault3DProps {
  documents: DocumentRecord[];
  analysis: AnalysisResult | null;
  selectedId: string | null;
  onSelectRecord: (id: string) => void;
  isAnalyzing?: boolean;
}

const CANVAS_BG = "#FFFBF2";
const IVORY_BASE = new THREE.Color("#FFFFFF");
const NOISE_DIM = new THREE.Color("#EFE9DA");
const SUPERSEDED_DIM = new THREE.Color("#FDE68A");
const PRISM_NEUTRAL = new THREE.Color("#DBEAFE");
const CHARCOAL_INK = "#18181B";

const DECISION_HEX: Record<Decision, string> = {
  eligible: "#10B981",
  ineligible: "#FF5A5F",
  insufficient_info: "#F59E0B",
};

const AUTHORITY_HEX: Record<AuthorityType, string> = {
  official_correction: "#8B5CF6",
  final_policy: "#2563EB",
  official_record: "#10B981",
  draft_policy: "#F59E0B",
  informal_message: "#F59E0B",
};

interface TileLayout {
  angle: number;
  basePos: THREE.Vector3;
  focalPos: THREE.Vector3;
  recededPos: THREE.Vector3;
  rotationY: number;
}

function computeTileLayout(index: number, total: number): TileLayout {
  const cols = 10;
  const rows = Math.max(1, Math.ceil(total / cols));
  const row = Math.floor(index / cols);
  const col = index % cols;

  const arcSpan = Math.PI * 0.88;
  const t = cols > 1 ? col / (cols - 1) - 0.5 : 0;
  const angle = t * arcSpan;

  const rowCenter = (rows - 1) / 2;
  const baseY = (rowCenter - row) * 1.25 + 0.15;

  const baseRadius = 5.2;
  const focalRadius = 2.85;
  const recededRadius = 6.35;

  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);

  return {
    angle,
    basePos: new THREE.Vector3(sinA * baseRadius, baseY, cosA * baseRadius - 1.2),
    focalPos: new THREE.Vector3(
      sinA * focalRadius,
      baseY * 0.55 + 0.1,
      cosA * focalRadius - 0.2
    ),
    recededPos: new THREE.Vector3(
      sinA * recededRadius,
      baseY,
      cosA * recededRadius - 1.6
    ),
    rotationY: angle,
  };
}

interface DocumentTileProps {
  doc: DocumentRecord;
  index: number;
  layout: TileLayout;
  isCited: boolean;
  isSupersededOrTrap: boolean;
  isSelected: boolean;
  hasAnalysis: boolean;
  tileAccentHex: string;
  onSelect: (id: string) => void;
}

function DocumentTile({
  doc,
  index,
  layout,
  isCited,
  isSupersededOrTrap,
  isSelected,
  hasAnalysis,
  tileAccentHex,
  onSelect,
}: DocumentTileProps) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const targetColor = useMemo(() => {
    if (!hasAnalysis) return IVORY_BASE;
    if (isCited) return new THREE.Color(tileAccentHex);
    if (isSupersededOrTrap) return SUPERSEDED_DIM;
    return NOISE_DIM;
  }, [hasAnalysis, isCited, isSupersededOrTrap, tileAccentHex]);

  const targetEmissive = useMemo(() => {
    if (hasAnalysis && isCited) return new THREE.Color(tileAccentHex);
    if (isSelected) return new THREE.Color("#2563EB");
    return new THREE.Color("#000000");
  }, [hasAnalysis, isCited, isSelected, tileAccentHex]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const mat = matRef.current;
    if (!group || !mat) return;

    const t = state.clock.elapsedTime;
    const hoverFloat = Math.sin(t * 1.15 + index * 0.45) * 0.045;

    let dest = layout.basePos;
    let targetScale = 1;

    if (hasAnalysis) {
      if (isCited) {
        dest = layout.focalPos;
        targetScale = 1.18;
      } else {
        dest = layout.recededPos;
        targetScale = isSupersededOrTrap ? 0.85 : 0.92;
      }
    }

    if (isSelected) {
      targetScale += 0.08;
    } else if (hovered) {
      targetScale += 0.05;
    }

    const lerpFactor = 1 - Math.exp(-5.5 * delta);
    group.position.x = THREE.MathUtils.lerp(group.position.x, dest.x, lerpFactor);
    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      dest.y + (hasAnalysis && isCited ? hoverFloat * 0.6 : hoverFloat),
      lerpFactor
    );
    group.position.z = THREE.MathUtils.lerp(group.position.z, dest.z, lerpFactor);

    const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, lerpFactor);
    group.scale.setScalar(nextScale);

    mat.color.lerp(targetColor, lerpFactor);
    mat.emissive.lerp(targetEmissive, lerpFactor);

    const targetEmissiveIntensity =
      hasAnalysis && isCited
        ? hovered || isSelected
          ? 0.44
          : 0.28
        : isSelected
          ? 0.16
          : 0;
    mat.emissiveIntensity = THREE.MathUtils.lerp(
      mat.emissiveIntensity,
      targetEmissiveIntensity,
      lerpFactor
    );

    const targetOpacity =
      !hasAnalysis || isCited || isSelected
        ? 1
        : isSupersededOrTrap
          ? 0.55
          : 0.72;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, lerpFactor);
  });

  const labelColor = hasAnalysis && isCited ? "#FFFFFF" : CHARCOAL_INK;
  const subLabel =
    hasAnalysis && isCited
      ? "PROOF"
      : hasAnalysis && isSupersededOrTrap
        ? "DROPPED"
        : "RECORD";
  const showFloatingLabel = hovered || (hasAnalysis && isCited);

  return (
    <group
      ref={groupRef}
      position={[layout.basePos.x, layout.basePos.y, layout.basePos.z]}
      rotation={[0, layout.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(doc.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {showFloatingLabel && (
        <Text
          position={[0, 0.42, 0.04]}
          fontSize={0.11}
          fontWeight={700}
          letterSpacing={0.08}
          color={hasAnalysis && isCited ? tileAccentHex : "#2563EB"}
          anchorX="center"
          anchorY="middle"
        >
          {hasAnalysis && isCited ? `★ ${doc.id} PROOF` : `INSPECT ${doc.id}`}
        </Text>
      )}

      <RoundedBox args={[0.92, 0.56, 0.075]} radius={0.05} smoothness={3}>
        <meshStandardMaterial
          ref={matRef}
          color="#FFFFFF"
          roughness={0.3}
          metalness={0.06}
          transparent
          opacity={1}
        />
      </RoundedBox>

      {isSelected && (
        <RoundedBox
          args={[0.99, 0.63, 0.04]}
          radius={0.06}
          smoothness={2}
          position={[0, 0, -0.025]}
        >
          <meshBasicMaterial
            color={hasAnalysis && isCited ? tileAccentHex : "#2563EB"}
          />
        </RoundedBox>
      )}

      <Text
        position={[0, 0.05, 0.045]}
        fontSize={0.18}
        fontWeight={700}
        color={labelColor}
        anchorX="center"
        anchorY="middle"
      >
        {doc.id}
      </Text>
      <Text
        position={[0, -0.14, 0.045]}
        fontSize={0.072}
        letterSpacing={0.08}
        color={hasAnalysis && isCited ? "#F4F4F5" : "#71717A"}
        anchorX="center"
        anchorY="middle"
      >
        {subLabel}
      </Text>
    </group>
  );
}

interface ProofPulseProps {
  start: THREE.Vector3;
  end: THREE.Vector3;
  color: string;
  phaseOffset: number;
}

function ProofPulse({ start, end, color, phaseOffset }: ProofPulseProps) {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const mesh = pulseRef.current;
    if (!mesh) return;
    const progress = (state.clock.elapsedTime * 0.58 + phaseOffset) % 1;
    mesh.position.lerpVectors(start, end, progress);
    const s = 0.75 + Math.sin(progress * Math.PI) * 0.55;
    mesh.scale.setScalar(s);
  });

  return (
    <mesh ref={pulseRef}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function StudioFloorRings() {
  const ringColors = ["#2563EB", "#8B5CF6", "#10B981", "#F59E0B"];
  return (
    <group position={[0, -1.85, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      {[2.2, 3.6, 5.1, 6.5].map((radius, idx) => (
        <mesh key={radius}>
          <ringGeometry args={[radius - 0.02, radius, 72]} />
          <meshBasicMaterial
            color={ringColors[idx]}
            transparent
            opacity={0.28 - idx * 0.04}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

interface DecisionPrismProps {
  decision: Decision | null;
  isAnalyzing: boolean;
}

function DecisionPrism({ decision, isAnalyzing }: DecisionPrismProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const targetColor = useMemo(() => {
    if (!decision) return PRISM_NEUTRAL;
    return new THREE.Color(DECISION_HEX[decision]);
  }, [decision]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const speed = isAnalyzing ? 1.9 : 0.48;
    mesh.rotation.y += delta * speed;
    mesh.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.14;
    mesh.position.y = 0.15 + Math.sin(state.clock.elapsedTime * 1.4) * 0.06;

    const lerpFactor = 1 - Math.exp(-5 * delta);
    mat.color.lerp(targetColor, lerpFactor);
    mat.emissive.lerp(
      decision ? targetColor : new THREE.Color("#2563EB"),
      lerpFactor
    );
    mat.emissiveIntensity = THREE.MathUtils.lerp(
      mat.emissiveIntensity,
      decision ? 0.28 : 0.08,
      lerpFactor
    );
  });

  return (
    <group position={[0, 0.15, 0]}>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.74, 0]} />
        <meshStandardMaterial
          ref={matRef}
          color="#DBEAFE"
          roughness={0.2}
          metalness={0.18}
        />
      </mesh>
      <Text
        position={[0, -1.05, 0]}
        fontSize={0.12}
        fontWeight={700}
        letterSpacing={0.12}
        color={decision ? DECISION_HEX[decision] : "#2563EB"}
        anchorX="center"
        anchorY="middle"
      >
        {isAnalyzing
          ? "ANALYZING..."
          : decision
            ? decision.replace("_", " ").toUpperCase()
            : "DECISION PRISM"}
      </Text>
    </group>
  );
}

function VaultScene({
  documents,
  analysis,
  selectedId,
  onSelectRecord,
  isAnalyzing = false,
}: EvidenceVault3DProps) {
  const hasAnalysis = analysis !== null;
  const decisionAccent = analysis ? DECISION_HEX[analysis.decision] : "#2563EB";

  const citedSet = useMemo(
    () => new Set(analysis?.evidence ?? []),
    [analysis]
  );

  const classifiedMap = useMemo(() => {
    const map = new Map<string, ClassifiedDocumentRecord>();
    for (const rec of analysis?.classifiedRecords ?? []) {
      map.set(rec.id, rec);
    }
    return map;
  }, [analysis]);

  const layouts = useMemo(
    () => documents.map((_, i) => computeTileLayout(i, documents.length)),
    [documents]
  );

  const proofConnections = useMemo(() => {
    if (!analysis) return [];
    const origin = new THREE.Vector3(0, 0.15, 0);
    return documents
      .map((doc, idx) => ({ doc, layout: layouts[idx] }))
      .filter(({ doc }) => citedSet.has(doc.id))
      .map(({ doc, layout }, idx) => {
        const rec = classifiedMap.get(doc.id);
        const beamColor =
          analysis.decision === "ineligible" && rec?.authorityType !== "final_policy"
            ? DECISION_HEX.ineligible
            : rec
              ? AUTHORITY_HEX[rec.authorityType]
              : decisionAccent;

        return {
          id: doc.id,
          origin,
          focal: layout.focalPos,
          color: beamColor,
          phaseOffset: idx * 0.22,
          points: [origin, layout.focalPos] as [THREE.Vector3, THREE.Vector3],
        };
      });
  }, [analysis, documents, layouts, citedSet, classifiedMap, decisionAccent]);

  return (
    <>
      <color attach="background" args={[CANVAS_BG]} />
      <fog attach="fog" args={[CANVAS_BG, 13, 24]} />

      <ambientLight intensity={1.2} />
      <directionalLight position={[6, 10, 8]} intensity={1.35} color="#FFFDF9" />
      <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#EFF6FF" />

      <StudioFloorRings />

      <DecisionPrism
        decision={analysis?.decision ?? null}
        isAnalyzing={isAnalyzing}
      />

      {proofConnections.map((conn) => (
        <React.Fragment key={`conn-${conn.id}`}>
          <Line
            points={conn.points}
            color={conn.color}
            lineWidth={2.2}
            transparent
            opacity={0.82}
          />
          <ProofPulse
            start={conn.focal}
            end={conn.origin}
            color={conn.color}
            phaseOffset={conn.phaseOffset}
          />
        </React.Fragment>
      ))}

      {documents.map((doc, index) => {
        const classified = classifiedMap.get(doc.id);
        const isSupersededOrTrap = Boolean(
          classified &&
            (classified.isSuperseded ||
              classified.authorityType === "draft_policy" ||
              classified.authorityType === "informal_message")
        );

        const tileAccentHex =
          analysis?.decision === "ineligible" &&
          classified?.authorityType !== "final_policy"
            ? DECISION_HEX.ineligible
            : classified
              ? AUTHORITY_HEX[classified.authorityType]
              : decisionAccent;

        return (
          <DocumentTile
            key={doc.id}
            doc={doc}
            index={index}
            layout={layouts[index]}
            isCited={citedSet.has(doc.id)}
            isSupersededOrTrap={isSupersededOrTrap}
            isSelected={selectedId === doc.id}
            hasAnalysis={hasAnalysis}
            tileAccentHex={tileAccentHex}
            onSelect={onSelectRecord}
          />
        );
      })}

      <OrbitControls
        enablePan={false}
        autoRotate={!hasAnalysis}
        autoRotateSpeed={0.55}
        minDistance={5.5}
        maxDistance={13.5}
        minPolarAngle={Math.PI / 4.2}
        maxPolarAngle={Math.PI / 1.85}
      />
    </>
  );
}

export function EvidenceVault3D(props: EvidenceVault3DProps) {
  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <div className="relative h-full w-full min-h-[420px] overflow-hidden rounded-2xl bg-[#FFFBF2]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.35, 9.2], fov: 44 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <VaultScene {...props} />
      </Canvas>
    </div>
  );
}
