<script lang="ts">
  /**
   * SettingsPage — tabbed settings. Lucide icons, slim design.
   */
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Separator } from '$lib/components/ui/separator';
  import { Switch } from '$lib/components/ui/switch';
  import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from '$lib/components/ui/card';
  import { ScrollArea } from '$lib/components/ui/scroll-area';
  import { User, Building2, Plug, Bell, Shield, Check } from '@lucide/svelte';

  let activeTab = $state<
    'profile' | 'workspace' | 'integrations' | 'notifications' | 'security'
  >('profile');
  let emailNotifs = $state(true);
  let pushNotifs = $state(true);
  let weeklyDigest = $state(false);
  let twoFA = $state(false);
</script>

<div class="page">
  <header class="header">
    <h1 class="title">Settings</h1>
  </header>

  <div class="body">
    <aside class="tab-sidebar">
      {#each [{ id: 'profile', label: 'Profile', icon: User }, { id: 'workspace', label: 'Workspace', icon: Building2 }, { id: 'integrations', label: 'Integrations', icon: Plug }, { id: 'notifications', label: 'Notifications', icon: Bell }, { id: 'security', label: 'Security', icon: Shield }] as tab}
        <button
          class="tab-btn"
          data-active={activeTab === tab.id}
          onclick={() => (activeTab = tab.id as typeof activeTab)}
        >
          <tab.icon size={14} strokeWidth={1.75} />
          {tab.label}
        </button>
      {/each}
    </aside>

    <Separator orientation="vertical" />

    <ScrollArea class="content-area">
      <main class="content">
        {#if activeTab === 'profile'}
          <Card>
            <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
            <CardContent class="form">
              <div class="field">
                <Label for="name">Name</Label><Input
                  id="name"
                  value="Artem Azmiev"
                />
              </div>
              <div class="field">
                <Label for="email">Email</Label><Input
                  id="email"
                  type="email"
                  value="achmilenko58@gmail.com"
                />
              </div>
              <div class="field">
                <Label for="title">Title</Label><Input
                  id="title"
                  value="Founder"
                />
              </div>
              <div class="field">
                <Label for="tz">Timezone</Label><Input
                  id="tz"
                  value="Europe/Kiev"
                />
              </div>
              <div class="actions">
                <Button variant="default" size="sm">Save changes</Button>
              </div>
            </CardContent>
          </Card>
        {:else if activeTab === 'workspace'}
          <Card>
            <CardHeader><CardTitle>Workspace</CardTitle></CardHeader>
            <CardContent class="form">
              <div class="field">
                <Label for="ws-name">Workspace name</Label><Input
                  id="ws-name"
                  value="Kinetic"
                />
              </div>
              <div class="field">
                <Label>Plan</Label>
                <div class="plan-row">
                  <Badge variant="secondary">Free plan</Badge>
                  <Button variant="outline" size="sm">Upgrade</Button>
                </div>
              </div>
              <div class="field">
                <Label>Default currency</Label><Input value="USD" />
              </div>
              <div class="actions">
                <Button variant="default" size="sm">Save</Button>
              </div>
            </CardContent>
          </Card>
        {:else if activeTab === 'integrations'}
          <Card>
            <CardHeader><CardTitle>Integrations</CardTitle></CardHeader>
            <CardContent>
              <div class="integrations">
                {#each [{ name: 'Google Workspace', desc: 'Gmail, Calendar, Contacts', connected: true, icon: 'G' }, { name: 'Microsoft 365', desc: 'Outlook, Calendar', connected: false, icon: 'M' }, { name: 'Slack', desc: 'Notifications & slash commands', connected: true, icon: 'S' }, { name: 'Stripe', desc: 'Payment sync', connected: false, icon: '$' }, { name: 'Twilio', desc: 'SMS & calling', connected: false, icon: 'T' }, { name: 'Resend', desc: 'Email delivery', connected: false, icon: 'R' }] as integration}
                  <div class="int-row">
                    <div class="int-icon">{integration.icon}</div>
                    <div class="int-info">
                      <p class="int-name">{integration.name}</p>
                      <p class="int-desc">{integration.desc}</p>
                    </div>
                    {#if integration.connected}
                      <Badge variant="success"
                        ><Check size={10} strokeWidth={2.5} /> Connected</Badge
                      >
                      <Button variant="outline" size="sm">Disconnect</Button>
                    {:else}
                      <Button variant="outline" size="sm">Connect</Button>
                    {/if}
                  </div>
                {/each}
              </div>
            </CardContent>
          </Card>
        {:else if activeTab === 'notifications'}
          <Card>
            <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
            <CardContent>
              <div class="toggle-list">
                {#each [{ label: 'Email notifications', desc: 'Receive emails for deal changes, task assignments, etc.', checked: emailNotifs, key: 'email' }, { label: 'Push notifications', desc: 'Browser push for real-time updates', checked: pushNotifs, key: 'push' }, { label: 'Weekly digest', desc: 'Summary of workspace activity every Monday', checked: weeklyDigest, key: 'digest' }] as item}
                  <div class="toggle-row">
                    <div class="toggle-info">
                      <p class="toggle-label">{item.label}</p>
                      <p class="toggle-desc">{item.desc}</p>
                    </div>
                    <Switch
                      checked={item.checked}
                      onCheckedChange={(v) => {
                        if (item.key === 'email') emailNotifs = v;
                        else if (item.key === 'push') pushNotifs = v;
                        else if (item.key === 'digest') weeklyDigest = v;
                      }}
                    />
                  </div>
                  <Separator />
                {/each}
              </div>
            </CardContent>
          </Card>
        {:else if activeTab === 'security'}
          <Card>
            <CardHeader><CardTitle>Security</CardTitle></CardHeader>
            <CardContent class="form">
              <div class="field">
                <Label for="curr-pw">Current password</Label><Input
                  id="curr-pw"
                  type="password"
                />
              </div>
              <div class="field">
                <Label for="new-pw">New password</Label><Input
                  id="new-pw"
                  type="password"
                />
              </div>
              <div class="field">
                <Label for="confirm-pw">Confirm new password</Label><Input
                  id="confirm-pw"
                  type="password"
                />
              </div>
              <Separator />
              <div class="toggle-row">
                <div class="toggle-info">
                  <p class="toggle-label">Two-factor authentication</p>
                  <p class="toggle-desc">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Switch bind:checked={twoFA} />
              </div>
              <div class="actions">
                <Button variant="default" size="sm">Update password</Button>
              </div>
            </CardContent>
          </Card>
        {/if}
      </main>
    </ScrollArea>
  </div>
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }
  .header {
    padding: 12px 16px 8px;
  }
  .title {
    font-size: 15px;
    font-weight: 600;
    margin: 0;
  }
  .body {
    flex: 1;
    display: flex;
    min-height: 0;
  }
  .tab-sidebar {
    width: 160px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 0 12px;
  }
  .tab-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 5px;
    transition: background-color 90ms;
    text-align: left;
  }
  .tab-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }
  .tab-btn[data-active='true'] {
    background: hsl(var(--accent));
    color: hsl(var(--accent-foreground));
  }
  .content-area {
    flex: 1;
    min-width: 0;
  }
  .content {
    padding: 16px;
    max-width: 700px;
  }
  :global(.form) {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field :global(input) {
    max-width: 360px;
  }
  .plan-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .actions {
    display: flex;
    gap: 4px;
    padding-top: 4px;
  }
  .integrations {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .int-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border: 1px solid hsl(var(--border));
    border-radius: 6px;
  }
  .int-icon {
    width: 32px;
    height: 32px;
    border-radius: 5px;
    background: hsl(var(--muted));
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 13px;
    flex-shrink: 0;
  }
  .int-info {
    flex: 1;
    min-width: 0;
  }
  .int-name {
    font-size: 13px;
    font-weight: 600;
    margin: 0 0 1px;
  }
  .int-desc {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
  .toggle-list {
    display: flex;
    flex-direction: column;
  }
  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0;
    gap: 16px;
  }
  .toggle-info {
    flex: 1;
  }
  .toggle-label {
    font-size: 13px;
    font-weight: 500;
    margin: 0 0 2px;
  }
  .toggle-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }
</style>
