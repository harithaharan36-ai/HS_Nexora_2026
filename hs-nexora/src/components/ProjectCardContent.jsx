import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import ProjectArt from './ProjectArt';

// Uses the existing portfolio DOM/classes. Live websites use external links;
// original concepts and supplied artwork retain accessible preview dialogs.
export default function ProjectCardContent({ project, onPreview }) {
  const live = Boolean(project.liveUrl);
  const uploaded = Boolean(project.image);
  const logo = project.category === 'Logos';
  const Visual = live ? 'a' : 'button';
  const Action = live ? 'a' : 'button';
  const link = live ? {
    href: project.liveUrl, target: '_blank', rel: 'noopener noreferrer',
  } : { type: 'button', onClick: () => onPreview(project) };
  return <>
    <Visual {...link} className="project-visual" aria-label={`View project: ${project.title}${live ? ' (opens in a new tab)' : ''}`}>
      {live ? <div className="project-art art-live"><img className="project-website-preview" src={project.thumbnail} alt={project.thumbnailAlt} width="1440" height="1014" loading="lazy" decoding="async" /></div> : uploaded ? <div className={`project-art ${logo ? 'art-logo-upload' : 'art-poster-upload'}`}><img className={logo ? 'project-logo-preview' : 'project-poster-preview'} src={project.thumbnail} alt={project.thumbnailAlt} width={project.imageWidth || 512} height={project.imageHeight || 768} loading="lazy" decoding="async" /></div> : <ProjectArt type={project.type} />}
      <span className="demo-label">{live ? 'LIVE WEBSITE' : uploaded ? (logo ? 'LOGO DESIGN' : 'POSTER DESIGN') : 'DEMO CONCEPT'}</span>
      <span className="project-open"><ArrowUpRight size={23} /></span>
    </Visual>
    <div className="project-info"><div><span>{project.category}</span><h3>{project.title}</h3></div>
      <Action {...link} className="icon-button" aria-label={`View ${project.title}${live ? ' (opens in a new tab)' : ''}`} title="View Project"><ArrowUpRight size={20} /></Action>
    </div>
  </>;
}
