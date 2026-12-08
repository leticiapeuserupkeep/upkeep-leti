import { Badge, Button, Dialog, Flex, Spinner, Text } from '@radix-ui/themes';
import { useEffect, useState } from 'react';
import { useAudit } from './lib/data';
import { shortSha } from './lib/format';
import { Progress } from './sections/Progress';
import { Sections } from './sections/Sections';

import { Components } from './sections/Components';
import { History } from './sections/History';

type Tab = 'progress' | 'sections' | 'components' | 'history';
const TABS: { key: Tab; label: string; soon?: string }[] = [
  { key: 'progress', label: 'Progress' },
  { key: 'sections', label: 'Sections & screens' },
  { key: 'components', label: 'Components' },
  { key: 'history', label: 'Audit history' },
];

const readHash = (): Tab => {
  const h = window.location.hash.slice(1) as Tab;
  return TABS.some((t) => t.key === h && !t.soon) ? h : 'progress';
};

export default function App() {
  const [tab, setTab] = useState<Tab>(readHash);
  const [runId, setRunId] = useState<string | null>(null);
  const [openRule, setOpenRule] = useState<string | null>(null);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const state = useAudit(runId);

  useEffect(() => {
    const onHash = () => setTab(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (t: Tab) => { window.location.hash = t; setTab(t); window.scrollTo({ top: 0 }); };

  return (
    <div className="app">
      <header className="top">
        <div className="wrap bar">
          <Flex direction="column">
            <h1 className="title">DS Migration Hub</h1>
            {state.status === 'ready' && (
              <Text size="1" color="gray">
                {state.data.current.meta.product.repo} · <code>{state.data.current.meta.product.branch}@{shortSha(state.data.current.meta.product.commit)}</code>
              </Text>
            )}
          </Flex>
          <RunAudit />
        </div>
        <nav className="wrap tabs" role="tablist" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.key} role="tab" className="tab" aria-selected={tab === t.key} disabled={!!t.soon} onClick={() => go(t.key)}>
              {t.label}{t.soon && <span className="soon">{t.soon}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="wrap main">
        {state.status === 'loading' && <Flex justify="center" py="9"><Spinner size="3" /></Flex>}
        {state.status === 'error' && <div className="note"><b>Could not load audit data.</b> {state.error}</div>}
        {state.status === 'ready' && (
          <>
            {tab === 'progress' && <Progress s={state.data.current} prev={state.data.previous} onOpenSection={(scene) => { setOpenSection(scene); go('sections'); }} />}
            {tab === 'sections' && <Sections s={state.data.current} openSection={openSection} setOpenSection={setOpenSection} />}
            {tab === 'components' && <Components s={state.data.current} openRule={openRule} setOpenRule={setOpenRule} />}
            {tab === 'history' && <History runs={state.data.runs} current={state.data.current} previous={state.data.previous} onSelect={setRunId} />}
          </>
        )}
      </main>
    </div>
  );
}

/** V1: audits run from the engine CLI. The server-side trigger (GitHub Actions + GitHub App) arrives in V1.1. */
function RunAudit() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>
        <Button size="2">Run audit</Button>
      </Dialog.Trigger>
      <Dialog.Content maxWidth="520px">
        <Dialog.Title>Run an audit</Dialog.Title>
        <Dialog.Description size="2" color="gray" mb="4">
          The one-click trigger needs a read-only GitHub App on <code>upkeepapp/web-app</code>, so repository credentials stay server-side. Until an org admin installs it, run the engine from a machine with read access:
        </Dialog.Description>
        <pre className="code">{`npm run audit -- \\
  --product <web-app checkout on main> \\
  --ds <web-app checkout on DES-587>`}</pre>
        <Flex direction="column" gap="2" mt="4">
          <Text size="2"><Badge variant="soft">Full</Badge> available now (about 5 seconds).</Text>
          <Text size="2"><Badge variant="soft" color="gray">Module · Flow · Screen · Component · Incremental</Badge> arrive with the server-side runner. They filter the same full scan.</Text>
        </Flex>
        <Flex justify="end" mt="5">
          <Dialog.Close><Button variant="soft" color="gray">Close</Button></Dialog.Close>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
