import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  Node,
  NodeTypes,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { DataPilotProvider, useDataPilot } from '../context/DataPilotContext';
import { AIModelProvider } from '../context/AIModelContext';
import { FloatingToolbar } from './FloatingToolbar';
import { WorkspaceDock } from './WorkspaceDock';
import { WelcomeNode } from './WelcomeNode';
import { BottomCommandBar } from './BottomCommandBar';
import TopographyBackgroundDemo from '@/components/animate-ui/backgrounds/TopographyBackgroundDemo';

// Window node imports
import { ExcelWindowNode } from './windows/ExcelWindowNode';
import { DataProfileWindowNode } from './windows/DataProfileWindowNode';
import { SQLWindowNode } from './windows/SQLWindowNode';
import { BIWindowNode } from './windows/BIWindowNode';
import { InsightsWindowNode } from './windows/InsightsWindowNode';
import { DataQualityWindowNode } from './windows/DataQualityWindowNode';
import { MissionLogWindowNode } from './windows/MissionLogWindowNode';
import { AIAssistantWindowNode } from './windows/AIAssistantWindowNode';
import { ReportWindowNode } from './windows/ReportWindowNode';
import { PowerBIWindowNode } from './windows/PowerBIWindowNode';

const nodeTypes: NodeTypes = {
  excelWindow: ExcelWindowNode,
  dataProfileWindow: DataProfileWindowNode,
  sqlWindow: SQLWindowNode,
  biWindow: BIWindowNode,
  powerBIWindow: PowerBIWindowNode,
  insightsWindow: InsightsWindowNode,
  dataQualityWindow: DataQualityWindowNode,
  missionLogWindow: MissionLogWindowNode,
  aiAssistantWindow: AIAssistantWindowNode,
  reportWindow: ReportWindowNode,
  welcomeNode: WelcomeNode,
};

// Mathematically calculated 3-row zero-overlap spatial layout
// Column 1: x: 40 to 820 (width 780, gap 40)
// Column 2: x: 860 to 1320 (width 460, gap 40)
// Column 3: x: 1360 to 1800 (width 440)
const WORKSPACE_LAYOUT = {
  // Row 1 (y: 30 to 490)
  excel: { x: 40, y: 30 },
  dataProfile: { x: 860, y: 30 },
  missionLog: { x: 1360, y: 30 },

  // Row 2 (y: 520 to 980) - 30px vertical gap
  sql: { x: 40, y: 520 },
  insights: { x: 860, y: 520 },
  dataQuality: { x: 1360, y: 520 },

  // Row 3 (y: 1010 to 1590) - 30px vertical gap
  powerbi: { x: 40, y: 1010 },
  report: { x: 960, y: 1010 },
};

function CanvasInner() {
  const { workbook, activeReport, agentState } = useDataPilot();
  const { fitView } = useReactFlow();

  const initialNodes: Node[] = [
    {
      id: 'welcome',
      type: 'welcomeNode',
      position: { x: 500, y: 110 },
      data: {},
      draggable: true,
    },
  ];

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Node helper: builds a window node with stable drag handle
  const createNode = useCallback(
    (type: string, id: string, position: { x: number; y: number }, extraData?: any): Node => ({
      id,
      type,
      position,
      data: {
        windowId: id,
        minimized: false,
        onMinimize: () => {
          setNodes(nds =>
            nds.map(n =>
              n.id === id
                ? { ...n, data: { ...n.data, minimized: !n.data?.minimized } }
                : n
            )
          );
        },
        onClose: () => {
          setNodes(nds => nds.filter(n => n.id !== id));
        },
        onFocus: () => {
          setNodes(nds => {
            if (nds[nds.length - 1]?.id === id) return nds;
            const target = nds.find(n => n.id === id);
            if (!target) return nds;
            return [...nds.filter(n => n.id !== id), target];
          });
        },
        ...extraData,
      },
      draggable: true,
    }),
    [setNodes]
  );

  // Manual open window handler (from toolbar or bottom bar)
  const openWindow = useCallback(
    (type: string, id: string, position: { x: number; y: number }, extraData?: any) => {
      setNodes(current => {
        const existing = current.find(n => n.id === id);
        if (existing) {
          // Bring to front and restore if minimized
          const restored = {
            ...existing,
            data: { ...existing.data, minimized: false },
          };
          return [...current.filter(n => n.id !== id), restored];
        }
        const newNode = createNode(type, id, position, extraData);
        return [...current.filter(n => n.id !== 'welcome'), newNode];
      });
    },
    [createNode, setNodes]
  );

  // Bring node to front on click
  const onNodeClick = useCallback(
    (_: any, clickedNode: Node) => {
      setNodes(nds => {
        if (nds[nds.length - 1]?.id === clickedNode.id) return nds;
        const target = nds.find(n => n.id === clickedNode.id);
        if (!target) return nds;
        return [...nds.filter(n => n.id !== clickedNode.id), target];
      });
    },
    [setNodes]
  );

  // Watch workbook load: spawn initial 4 non-overlapping windows ATOMICALLY
  const prevWorkbookRef = useRef<string | null>(null);
  const prevReportRef = useRef<string | null>(null);
  const prevStageRef = useRef<string>('idle');

  React.useEffect(() => {
    if (!workbook) return;
    if (prevWorkbookRef.current === workbook.fileName) return;
    prevWorkbookRef.current = workbook.fileName;

    // Create the 4 non-overlapping initial workspace windows in one single state update
    const demoWindows: Node[] = [
      createNode('excelWindow', 'excel', WORKSPACE_LAYOUT.excel),
      createNode('dataProfileWindow', 'dataProfile', WORKSPACE_LAYOUT.dataProfile),
      createNode('missionLogWindow', 'missionLog', WORKSPACE_LAYOUT.missionLog),
      createNode('sqlWindow', 'sql', WORKSPACE_LAYOUT.sql),
    ];

    setNodes(demoWindows);

    // Smoothly fit view so all 4 windows fit into the viewport with comfortable padding
    setTimeout(() => {
      fitView({ padding: 0.1, duration: 450 });
    }, 120);
  }, [workbook, fitView, createNode, setNodes]);

  // Watch agent planning — bring mission log to front
  React.useEffect(() => {
    if (agentState.stage === 'planning' && prevStageRef.current !== 'planning') {
      setNodes(nds => {
        const mLog = nds.find(n => n.id === 'missionLog');
        if (!mLog) return nds;
        return [...nds.filter(n => n.id !== 'missionLog'), mLog];
      });
    }
    prevStageRef.current = agentState.stage;
  }, [agentState.stage, setNodes]);

  // Watch report completion: spawn synthesized windows (ZERO OVERLAP with Row 1 & Row 2)
  React.useEffect(() => {
    if (!activeReport) return;
    if (prevReportRef.current === activeReport.id) return;
    prevReportRef.current = activeReport.id;

    // Add the 4 synthesis windows atomically
    setNodes(current => {
      const existingIds = new Set(current.map(n => n.id));
      const newSynthesisNodes: Node[] = [
        !existingIds.has('insights') && createNode('insightsWindow', 'insights', WORKSPACE_LAYOUT.insights),
        !existingIds.has('dataQuality') && createNode('dataQualityWindow', 'dataQuality', WORKSPACE_LAYOUT.dataQuality),
        !existingIds.has('powerbi') && createNode('powerBIWindow', 'powerbi', WORKSPACE_LAYOUT.powerbi),
        !existingIds.has('report') && createNode('reportWindow', 'report', WORKSPACE_LAYOUT.report),
      ].filter(Boolean) as Node[];

      return [...current, ...newSynthesisNodes];
    });

    // Smoothly fit view to encompass all 8 windows
    setTimeout(() => {
      fitView({ padding: 0.08, duration: 600 });
    }, 150);
  }, [activeReport, fitView, createNode, setNodes]);

  // Minimized windows for the dock
  const minimizedWindows = useMemo(() => {
    return nodes.filter(n => n.data?.minimized).map(n => n.id);
  }, [nodes]);

  const handleRestoreFromDock = useCallback(
    (id: string) => {
      setNodes(nds =>
        nds.map(n =>
          n.id === id
            ? { ...n, data: { ...n.data, minimized: false } }
            : n
        )
      );
    },
    [setNodes]
  );

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#090B0F',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Interactive Topography Elevation Background */}
      <TopographyBackgroundDemo
        lineColor="rgba(214, 179, 106, 0.65)"
        levels={20}
        speed={1}
        scale={1.0}
        peak={1.2}
        interactive={true}
      />

      {/* Top Floating Navigation Toolbar (52px height) */}
      <FloatingToolbar
        onOpenWindow={openWindow}
        onFitView={() => fitView({ padding: 0.1, duration: 400 })}
      />

      {/* React Flow Infinite Canvas Container: starts at top: 52px so NO window hides behind top bar */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'transparent',
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          defaultViewport={{ x: 30, y: 20, zoom: 0.72 }}
          minZoom={0.12}
          maxZoom={2.4}
          fitViewOptions={{ padding: 0.1 }}
          panOnScroll={false}
          panOnDrag={true}
          zoomOnScroll={true}
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
          selectNodesOnDrag={false}
          onNodeClick={onNodeClick}
          proOptions={{ hideAttribution: true }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={36}
            size={1}
            color="rgba(214,179,106,0.12)"
            bgColor="transparent"
          />
          <Controls
            style={{
              background: '#151920',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              bottom: 80,
            }}
          />
          <MiniMap
            style={{
              background: '#151920',
              border: '1px solid rgba(255,255,255,0.08)',
              bottom: 80,
            }}
            nodeColor={() => '#D6B36A33'}
            maskColor="rgba(9,11,15,0.65)"
          />
        </ReactFlow>
      </div>

      {/* Bottom Command Bar with universal document upload and natural language input */}
      <BottomCommandBar onOpenWindow={openWindow} />

      {/* Dock for minimized windows */}
      <WorkspaceDock
        minimizedWindows={minimizedWindows}
        onRestore={handleRestoreFromDock}
      />
    </div>
  );
}

export function CanvasWorkspace() {
  return (
    <DataPilotProvider>
      <AIModelProvider>
        <ReactFlowProvider>
          <CanvasInner />
        </ReactFlowProvider>
      </AIModelProvider>
    </DataPilotProvider>
  );
}
