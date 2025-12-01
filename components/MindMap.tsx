import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { GoalPlan } from '../types';
import { Icons } from '../constants';

interface MindMapProps {
  plans: GoalPlan[];
  onAddTask: (taskTitle: string, taskMeaning: string) => void;
  onModifyPlan: (plan: GoalPlan) => void;
}

// Internal component for rendering a single plan's D3 visualization
const GoalMapVisualization: React.FC<{ plan: GoalPlan; onAddTask: (t: string, m: string) => void }> = ({ plan, onAddTask }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!plan || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const width = 800;
    const height = 500;
    
    // Transform data for D3 hierarchy
    const data = {
      name: plan.user_objective,
      type: 'root',
      meaning: plan.meaning,
      children: plan.phases.map(phase => ({
        name: phase.phase_name,
        type: 'phase',
        meaning: phase.milestone,
        children: phase.tasks.map(task => ({
          name: task.title,
          type: 'task',
          meaning: task.why,
          id: task.id // Keep ID for tasks
        }))
      }))
    };

    const root = d3.hierarchy(data);
    const treeLayout = d3.tree().size([height - 60, width - 200]);
    treeLayout(root);

    // Center the tree
    const g = svg.append('g').attr('transform', 'translate(100, 30)');

    // Links
    g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 2)
      .attr('d', d3.linkHorizontal()
        .x((d: any) => d.y)
        .y((d: any) => d.x) as any
      );

    // Nodes
    const nodes = g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', (d: any) => `node ${d.data.type === 'task' ? 'cursor-pointer hover:opacity-80' : ''}`)
      .attr('transform', (d: any) => `translate(${d.y},${d.x})`)
      .on('click', (event, d: any) => {
        if (d.data.type === 'task') {
          onAddTask(d.data.name, d.data.meaning);
          
          // Visual feedback
          d3.select(event.currentTarget).select('circle')
            .transition().duration(200)
            .attr('r', 10)
            .attr('fill', '#22c55e') // Green success
            .transition().duration(200)
            .attr('r', 6)
            .attr('fill', '#f1f5f9')
            .attr('stroke', '#0ea5e9');
        }
      });

    // Node Circles
    nodes.append('circle')
      .attr('r', (d: any) => d.data.type === 'root' ? 10 : 6)
      .attr('fill', (d: any) => {
        if (d.data.type === 'root') return '#0c4a6e'; // brand-900
        if (d.data.type === 'phase') return '#0ea5e9'; // brand-500
        return '#f1f5f9'; // white/slate-100
      })
      .attr('stroke', (d: any) => d.data.type === 'task' ? '#0ea5e9' : 'none')
      .attr('stroke-width', 2);

    // Labels
    nodes.append('text')
      .attr('dy', (d: any) => d.data.type === 'root' ? -20 : 4)
      .attr('dx', (d: any) => d.data.type === 'root' ? 0 : (d.children ? -12 : 12))
      .style('text-anchor', (d: any) => d.data.type === 'root' ? 'middle' : (d.children ? 'end' : 'start'))
      .text((d: any) => d.data.name)
      .style('font-size', '12px')
      .style('font-family', 'Inter, sans-serif')
      .style('font-weight', (d: any) => d.data.type === 'root' ? '700' : '500')
      .style('fill', '#334155');

    // Tooltips (Simple SVG title for demo, sophisticated divs usually better)
    nodes.append('title').text((d: any) => `Why? ${d.data.meaning}`);

  }, [plan, onAddTask]);

  return (
    <div className="w-full h-[500px] overflow-auto bg-slate-50 rounded-b-xl border-t border-slate-100 flex flex-col items-center">
      <svg ref={svgRef} width={800} height={500} className="my-auto"></svg>
    </div>
  );
};

const MindMap: React.FC<MindMapProps> = ({ plans, onAddTask, onModifyPlan }) => {
  const [expandedId, setExpandedId] = useState<string | null>(plans.length > 0 ? plans[plans.length - 1].goal_id : null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  if (plans.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
          <Icons.Map className="w-16 h-16 mb-4 text-slate-200" />
          <p className="text-lg mb-4">No strategic plans yet.</p>
          <p className="text-sm">Chat with the AI Agent to build your first roadmap.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto space-y-4 pr-2">
      <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 sticky top-0 z-10">
         <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <Icons.Map className="w-5 h-5 text-brand-600" />
            Strategy Map ({plans.length} Goals)
         </h3>
         <span className="text-xs text-slate-400 mt-1 block">
           Click headers to expand/collapse. Use "Adjust with AI" to refine plans using the latest web info.
         </span>
      </div>

      {plans.map((plan) => (
        <div key={plan.goal_id} className="bg-white rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
          <div 
            className={`w-full flex items-center justify-between p-5 text-left transition-colors ${expandedId === plan.goal_id ? 'bg-slate-50 rounded-t-xl' : 'rounded-xl hover:bg-slate-50'}`}
          >
            <div className="flex-1 cursor-pointer" onClick={() => toggleExpand(plan.goal_id)}>
              <h4 className="font-bold text-lg text-slate-800">{plan.user_objective}</h4>
              <p className="text-sm text-slate-500 mt-1 line-clamp-1">{plan.meaning}</p>
            </div>
            
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => onModifyPlan(plan)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:text-brand-600 hover:border-brand-200 transition-colors shadow-sm"
                >
                    <Icons.Sparkles className="w-3 h-3" />
                    Adjust with AI
                </button>
                <button 
                   onClick={() => toggleExpand(plan.goal_id)}
                   className={`p-2 rounded-full bg-white border border-slate-200 text-slate-400 transition-transform duration-200 ${expandedId === plan.goal_id ? 'rotate-180' : ''}`}
                >
                   <Icons.ChevronDown className="w-5 h-5" />
                </button>
            </div>
          </div>
          
          {expandedId === plan.goal_id && (
             <div className="animate-fade-in">
               {plan.user_situation_summary && (
                   <div className="px-5 py-3 bg-amber-50 border-y border-amber-100 text-amber-900 text-sm flex flex-col gap-2">
                        <div>
                            <span className="font-bold uppercase text-xs tracking-wide text-amber-700 block mb-1">User Context</span>
                            {plan.user_situation_summary}
                        </div>
                        {plan.grounding_sources && plan.grounding_sources.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-amber-200/50">
                                <span className="font-bold uppercase text-xs tracking-wide text-amber-700 block mb-1">Methodology Sources (Google Search)</span>
                                <ul className="list-disc pl-4 space-y-1">
                                    {plan.grounding_sources.map((source, idx) => (
                                        <li key={idx}>
                                            <a href={source.url} target="_blank" rel="noreferrer" className="text-amber-700 underline hover:text-amber-900">
                                                {source.title || source.url}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                   </div>
               )}
               <GoalMapVisualization plan={plan} onAddTask={onAddTask} />
             </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default MindMap;