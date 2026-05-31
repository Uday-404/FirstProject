import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Network } from 'lucide-react';

const NetworkGraph = ({ simulationActive }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = 350;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Generate network data
    const numNodes = simulationActive ? 25 : 15;
    const nodes = Array.from({ length: numNodes }, (_, i) => ({
      id: i,
      infected: simulationActive && Math.random() > 0.6,
      x: Math.random() * width,
      y: Math.random() * height,
    }));

    const links = [];
    nodes.forEach((node, i) => {
      const numConnections = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < numConnections; j++) {
        const target = Math.floor(Math.random() * nodes.length);
        if (target !== i) {
          links.push({ source: i, target });
        }
      }
    });

    // Create simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).distance(80))
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(20));

    // Draw links
    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#1A1A1A')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.6);

    // Draw nodes
    const node = svg.append('g')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', 6)
      .attr('fill', d => d.infected ? '#FF3B30' : '#00E5FF')
      .attr('stroke', d => d.infected ? '#FF3B30' : '#00E5FF')
      .attr('stroke-width', 2)
      .style('filter', d => d.infected ? 'drop-shadow(0 0 8px #FF3B30)' : 'drop-shadow(0 0 6px #00E5FF)');

    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      node
        .attr('cx', d => d.x)
        .attr('cy', d => d.y);
    });

    return () => simulation.stop();
  }, [simulationActive]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm" data-testid="network-graph">
      <div className="h-12 border-b border-[#1A1A1A] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono">NETWORK TOPOLOGY</span>
        </div>
      </div>
      
      <div className="p-4">
        <svg ref={svgRef} className="w-full" />
        
        <div className="mt-4 flex items-center gap-6 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyber-cyan glow-cyan" />
            <span className="text-zinc-400">Normal Node</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-alert-red glow-red" />
            <span className="text-zinc-400">Compromised</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkGraph;
