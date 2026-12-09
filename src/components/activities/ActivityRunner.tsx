import type { Activity } from '@/types';
import { ActivityShell } from './Shell';
import { BinaryBody, BugBody, ChoiceBody, MatchBody, PredictBody, SequenceBody, SortBody, TraceBody } from './simple';
import { ClassifyBody, MazeBody, PythonBody, RulesBody, SqlBody, WebBody } from './lab-activities';

/** Renders any activity (14 kinds) inside the shared frame (hints, attempts, solution, progress). */
export function ActivityRunner({ activity: a, practice, onSolved, speak }: { activity: Activity; practice?: boolean; onSolved?: () => void; speak?: boolean }) {
  return (
    <ActivityShell key={a.id} a={a} practice={practice} onSolved={onSolved} speak={speak}>
      {(ctl) => {
        switch (a.kind) {
          case 'sequence': return <SequenceBody a={a} ctl={ctl} />;
          case 'choice': return <ChoiceBody a={a} ctl={ctl} />;
          case 'match': return <MatchBody a={a} ctl={ctl} />;
          case 'sort': return <SortBody a={a} ctl={ctl} />;
          case 'maze': return <MazeBody a={a} ctl={ctl} />;
          case 'bug': return <BugBody a={a} ctl={ctl} />;
          case 'predict': return <PredictBody a={a} ctl={ctl} />;
          case 'python': return <PythonBody a={a} ctl={ctl} />;
          case 'web': return <WebBody a={a} ctl={ctl} />;
          case 'sql': return <SqlBody a={a} ctl={ctl} />;
          case 'classify': return <ClassifyBody a={a} ctl={ctl} />;
          case 'rules': return <RulesBody a={a} ctl={ctl} />;
          case 'binary': return <BinaryBody a={a} ctl={ctl} />;
          case 'trace': return <TraceBody a={a} ctl={ctl} />;
        }
      }}
    </ActivityShell>
  );
}
