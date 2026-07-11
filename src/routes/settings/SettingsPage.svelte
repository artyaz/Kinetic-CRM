<script lang="ts">
  /**
   * SettingsPage — tabbed settings with shadcn-style tabs.
   * Source: research/shadcn-06-content-org.md
   */
  import { Badge } from '$lib/components/ui/badge';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Separator } from '$lib/components/ui/separator';
  import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from '$lib/components/ui/card';

  let activeTab = $state<
    'profile' | 'workspace' | 'integrations' | 'notifications' | 'security'
  >('profile');
  let darkMode = $state(false);
  let emailNotifs = $state(true);
  let pushNotifs = $state(true);
  let weeklyDigest = $state(false);
</script>

<div class="settings-page">
  <header class="page-header">
    <h1 class="page-title">Settings</h1>
  </header>

  <div class="settings-body">
    <!-- Tab sidebar -->
    <aside class="tab-sidebar">
      {#each [{ id: 'profile', label: 'Profile' }, { id: 'workspace', label: 'Workspace' }, { id: 'integrations', label: 'Integrations' }, { id: 'notifications', label: 'Notifications' }, { id: 'security', label: 'Security' }] as tab}
        <button
          class="tab-btn"
          data-active={activeTab === tab.id}
          onclick={() => (activeTab = tab.id as typeof activeTab)}
        >
          {tab.label}
        </button>
      {/each}
    </aside>

    <Separator orientation="vertical" />

    <!-- Tab content -->
    <main class="tab-content">
      {#if activeTab === 'profile'}
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent class="form-grid">
            <div class="form-row">
              <Label for="name">Name</Label>
              <Input id="name" value="Artem Azmiev" class="form-input" />
            </div>
            <div class="form-row">
              <Label for="email">Email</Label>
              <Input
                id="email"
                type="email"
                value="achmilenko58@gmail.com"
                class="form-input"
              />
            </div>
            <div class="form-row">
              <Label for="title">Title</Label>
              <Input id="title" value="Founder" class="form-input" />
            </div>
            <div class="form-row">
              <Label for="tz">Timezone</Label>
              <Input id="tz" value="Europe/Kiev" class="form-input" />
            </div>
            <div class="form-actions">
              <Button variant="default" size="sm">Save changes</Button>
              <Button variant="ghost" size="sm">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      {:else if activeTab === 'workspace'}
        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
          </CardHeader>
          <CardContent class="form-grid">
            <div class="form-row">
              <Label for="ws-name">Workspace name</Label>
              <Input id="ws-name" value="Kinetic" class="form-input" />
            </div>
            <div class="form-row">
              <Label for="ws-plan">Plan</Label>
              <div class="plan-info">
                <Badge variant="secondary">Free plan</Badge>
                <Button variant="outline" size="sm">Upgrade</Button>
              </div>
            </div>
            <div class="form-row">
              <Label>Default currency</Label>
              <Input value="USD" class="form-input" />
            </div>
            <div class="form-actions">
              <Button variant="default" size="sm">Save</Button>
            </div>
          </CardContent>
        </Card>
      {:else if activeTab === 'integrations'}
        <Card>
          <CardHeader>
            <CardTitle>Integrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="integrations-list">
              {#each [{ name: 'Google Workspace', desc: 'Gmail, Calendar, Contacts', connected: false, icon: 'G' }, { name: 'Microsoft 365', desc: 'Outlook, Calendar', connected: false, icon: 'M' }, { name: 'Slack', desc: 'Notifications & slash commands', connected: true, icon: 'S' }, { name: 'Stripe', desc: 'Payment sync', connected: false, icon: '$' }, { name: 'Twilio', desc: 'SMS & calling', connected: false, icon: 'T' }] as integration}
                <div class="integration-row">
                  <div class="int-icon">{integration.icon}</div>
                  <div class="int-info">
                    <p class="int-name">{integration.name}</p>
                    <p class="int-desc">{integration.desc}</p>
                  </div>
                  {#if integration.connected}
                    <Badge variant="success">Connected</Badge>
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
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="toggle-list">
              {#each [{ label: 'Email notifications', desc: 'Receive emails when deals change, tasks are assigned, etc.', checked: emailNotifs }, { label: 'Push notifications', desc: 'Browser push for real-time updates', checked: pushNotifs }, { label: 'Weekly digest', desc: 'Summary of your workspace activity every Monday', checked: weeklyDigest }] as item}
                <div class="toggle-row">
                  <div class="toggle-info">
                    <p class="toggle-label">{item.label}</p>
                    <p class="toggle-desc">{item.desc}</p>
                  </div>
                  <button
                    class="toggle-switch"
                    data-checked={item.checked}
                    onclick={() => {
                      if (item.label === 'Email notifications')
                        emailNotifs = !emailNotifs;
                      else if (item.label === 'Push notifications')
                        pushNotifs = !pushNotifs;
                      else if (item.label === 'Weekly digest')
                        weeklyDigest = !weeklyDigest;
                    }}
                    role="switch"
                    aria-checked={item.checked}
                    aria-label={item.label}
                  >
                    <span class="toggle-thumb"></span>
                  </button>
                </div>
              {/each}
            </div>
          </CardContent>
        </Card>
      {:else if activeTab === 'security'}
        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
          </CardHeader>
          <CardContent class="form-grid">
            <div class="form-row">
              <Label for="curr-pw">Current password</Label>
              <Input id="curr-pw" type="password" value="" class="form-input" />
            </div>
            <div class="form-row">
              <Label for="new-pw">New password</Label>
              <Input id="new-pw" type="password" value="" class="form-input" />
            </div>
            <div class="form-row">
              <Label for="confirm-pw">Confirm new password</Label>
              <Input
                id="confirm-pw"
                type="password"
                value=""
                class="form-input"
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
              <button
                class="toggle-switch"
                data-checked={darkMode}
                onclick={() => (darkMode = !darkMode)}
                role="switch"
                aria-checked={darkMode}
                aria-label="2FA"
              >
                <span class="toggle-thumb"></span>
              </button>
            </div>
            <div class="form-actions">
              <Button variant="default" size="sm">Update password</Button>
            </div>
          </CardContent>
        </Card>
      {/if}
    </main>
  </div>
</div>

<style>
  .settings-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .page-header {
    padding: 16px 20px 12px;
  }

  .page-title {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
  }

  .settings-body {
    flex: 1;
    display: flex;
    min-height: 0;
    padding: 0 20px 20px;
    gap: 0;
  }

  .tab-sidebar {
    width: 160px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-right: 16px;
  }

  .tab-btn {
    text-align: left;
    padding: 7px 10px;
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--muted-foreground));
    border-radius: 6px;
    transition:
      background-color 90ms,
      color 90ms;
  }

  .tab-btn:hover {
    background: hsl(var(--secondary));
    color: hsl(var(--foreground));
  }

  .tab-btn[data-active='true'] {
    background: hsl(var(--accent));
    color: hsl(var(--accent-foreground));
  }

  .tab-content {
    flex: 1;
    overflow-y: auto;
    padding-left: 20px;
    min-width: 0;
  }

  :global(.form-grid) {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .form-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  :global(.form-input) {
    max-width: 360px;
  }

  .plan-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .form-actions {
    display: flex;
    gap: 6px;
    padding-top: 8px;
  }

  /* Integrations */
  .integrations-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .integration-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    border: 1px solid hsl(var(--border));
    border-radius: 8px;
  }

  .int-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: hsl(var(--muted));
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 14px;
    color: hsl(var(--foreground));
    flex-shrink: 0;
  }

  .int-info {
    flex: 1;
    min-width: 0;
  }

  .int-name {
    font-size: 13px;
    font-weight: 600;
    margin: 0 0 2px;
  }

  .int-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }

  /* Toggle list */
  .toggle-list {
    display: flex;
    flex-direction: column;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    gap: 16px;
  }

  .toggle-info {
    flex: 1;
  }

  .toggle-label {
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--foreground));
    margin: 0 0 2px;
  }

  .toggle-desc {
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }

  .toggle-switch {
    position: relative;
    width: 36px;
    height: 20px;
    background: hsl(var(--border));
    border-radius: 9999px;
    transition: background-color 140ms;
    flex-shrink: 0;
  }

  .toggle-switch[data-checked='true'] {
    background: hsl(var(--primary));
  }

  .toggle-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: hsl(var(--card));
    border-radius: 50%;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: transform 140ms cubic-bezier(0.2, 0, 0, 1);
  }

  .toggle-switch[data-checked='true'] .toggle-thumb {
    transform: translateX(16px);
  }
</style>
