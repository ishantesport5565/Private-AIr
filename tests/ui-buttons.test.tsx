// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { installAirlockNetworkMonitor } from '../src/utils/airlockMonitor';

describe('Private-Air UI Buttons & Real File Upload Verification', () => {
  let clipboardText = '';
  const createdDownloads: { filename: string; content: string }[] = [];

  beforeAll(() => {
    installAirlockNetworkMonitor();

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    class MockIntersectionObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = vi.fn(() => []);
      root = null;
      rootMargin = '';
      thresholds = [];
    }
    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      value: MockIntersectionObserver,
    });
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      writable: true,
      value: MockIntersectionObserver,
    });

    Element.prototype.scrollIntoView = vi.fn();

    Object.defineProperty(navigator, 'clipboard', {
      writable: true,
      value: {
        writeText: vi.fn(async (text: string) => {
          clipboardText = text;
        }),
      },
    });

    URL.createObjectURL = vi.fn((blob: Blob) => {
      void blob.text().then((txt) => {
        createdDownloads.push({ filename: 'blob', content: txt });
      });
      return 'blob:mock-url';
    });
    URL.revokeObjectURL = vi.fn();
    HTMLAnchorElement.prototype.click = vi.fn();
  });

  afterEach(() => {
    cleanup();
    clipboardText = '';
    createdDownloads.length = 0;
  });

  it('verifies Boot Intro Skip, Hero CTAs, Guide modal, Prompt Log modal, and Zero-Network popover', async () => {
    window.sessionStorage.clear();
    render(<App />);

    // 0. Boot Intro appears on first load and Skip dismisses it cleanly
    expect(
      screen.getByRole('region', { name: /Private-Air secure boot sequence/i }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Skip intro animation/i }));

    // 1. Hero CTA buttons exist and work
    const startBtn = screen.getByRole('button', { name: /Upload File or Paste Text/i });
    fireEvent.click(startBtn);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();

    const guideBtn = screen.getByRole('button', { name: /30-Second Guide/i });
    fireEvent.click(guideBtn);
    expect(
      await screen.findByRole(
        'dialog',
        { name: /How to Use Private-Air/i },
        { timeout: 4000 },
      ),
    ).toBeTruthy();

    // Verify Interactive Audio-Visual Walkthrough & live video canvas inside Guide
    expect(screen.getByText(/Interactive Audio-Visual Walkthrough/i)).toBeTruthy();
    expect(screen.getByText(/AI UI WALKTHROUGH VIDEO/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Play Walkthrough/i }));
    expect(screen.getByRole('button', { name: /^Pause$/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Next scene/i }));
    expect(await screen.findByText(/02 \/\/ MASKING CONTROLS/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Mute Voice/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mute Music/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Pause$/i }));

    // Switch to Hindi narration and verify localized copy & controls
    fireEvent.click(screen.getByRole('button', { name: /^हिंदी$/i }));
    expect(await screen.findByText(/दूसरा कदम/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /गाइड चलाएं/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^English$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Close instructions/i }));
    expect(screen.queryByRole('dialog', { name: /How to Use Private-Air/i })).toBeNull();

    // 2. Zero-Network header proof popover + Offline Matrix Mode toggle
    fireEvent.click(
      screen.getByRole('button', { name: /Inspect runtime zero-network guard telemetry/i }),
    );
    expect(screen.getByText(/ZERO-EGRESS GUARD/i)).toBeTruthy();
    const offlineToggle = screen.getByRole('button', { name: /Offline Matrix Mode/i });
    fireEvent.click(offlineToggle);
    expect(offlineToggle.textContent).toContain('ON');
    fireEvent.click(offlineToggle);
    expect(offlineToggle.textContent).toContain('OFF');

    // 3. Prompt Log removed
    expect(screen.queryByRole('button', { name: /Build Prompt Log/i })).toBeNull();

    // 4. Open Live Dashboard CTA button & Validators Load Subsystem Sample button
    fireEvent.click(screen.getByRole('button', { name: /Open Live Dashboard/i }));
    const subsystemBtns = await screen.findAllByRole(
      'button',
      { name: /Load Subsystem Sample/i },
      { timeout: 4000 },
    );
    expect(subsystemBtns.length).toBe(3);
    fireEvent.click(subsystemBtns[1]); // Verhoeff Aadhaar & PAN
    expect(screen.getAllByText('candidate-kyc-profile.txt').length).toBeGreaterThan(0);
  }, 15000);

  it('uploads real text and CSV sample files and verifies masking modes, exports, and Clear', async () => {
    render(<App />);

    // Intro should NOT replay once sessionStorage key is set
    expect(
      screen.queryByRole('region', { name: /Private-Air secure boot sequence/i }),
    ).toBeNull();

    const fileInput = screen.getByLabelText(/Upload text or CSV file/i) as HTMLInputElement;

    const csvSample = [
      'id,name,email,phone,ip',
      '1,"Leanne Graham",Sincere@april.biz,+1-770-736-8031,192.168.10.24',
      '2,"Ervin Howell",Shanna@melissa.tv,+91 98765 43210,10.0.5.12',
    ].join('\n');
    const csvFile = new File([csvSample], 'internet-users.csv', { type: 'text/csv' });

    fireEvent.change(fileInput, { target: { files: [csvFile] } });

    await waitFor(() => {
      expect(screen.getAllByText('internet-users.csv').length).toBeGreaterThan(0);
    });

    // Switch to Fake Labels (pseudonymize) -> USER_01 / USER_02, PseudonymTable & AI Re-Hydrator render
    fireEvent.click(screen.getByRole('radio', { name: /Fake Labels/i }));
    expect(screen.getByText(/Local Deterministic Pseudonym Map/i)).toBeTruthy();
    expect(screen.getByText(/Paste AI Reply to Restore Real Details Locally/i)).toBeTruthy();

    // Test AI Round-Trip Re-Hydrator swaps USER_01 back to Sincere@april.biz locally
    const aiReplyBox = screen.getByLabelText(/Paste AI Response/i) as HTMLTextAreaElement;
    fireEvent.change(aiReplyBox, { target: { value: 'Contact USER_01 directly.' } });
    expect(screen.getByText('Contact Sincere@april.biz directly.')).toBeTruthy();
    expect(screen.getByText('1 restored')).toBeTruthy();
    const downloadMapBtn = screen.getByRole('button', { name: /Download pseudonym-map\.json/i });
    fireEvent.click(downloadMapBtn);
    await waitFor(() => {
      expect(createdDownloads.some((d) => d.content.includes('USER_01'))).toBe(true);
    });

    // Save sample file button inside example card
    const saveSampleBtns = screen.getAllByRole('button', { name: /^Save /i });
    expect(saveSampleBtns.length).toBeGreaterThan(0);

    // Switch to Hide Completely + toggle category label checkbox + Copy Safe Text
    fireEvent.click(screen.getByRole('radio', { name: /Hide Completely/i }));
    const labelToggle = screen.getByLabelText(/Include Category Label/i) as HTMLInputElement;
    expect(labelToggle.checked).toBe(true);
    fireEvent.click(labelToggle);
    expect(labelToggle.checked).toBe(false);
    fireEvent.click(labelToggle);
    const copyBtns = screen.getAllByRole('button', { name: /Copy Safe Text/i });
    fireEvent.click(copyBtns[0]);
    await waitFor(() => {
      expect(clipboardText).toContain('[REDACTED_EMAIL]');
      expect(screen.getByText(/COPIED SAFE OUTPUT TO CLIPBOARD/i)).toBeTruthy();
    });

    // Save .csv & Export Audit JSON
    fireEvent.click(screen.getByRole('button', { name: /Save \.csv/i }));
    fireEvent.click(screen.getByRole('button', { name: /Export Audit JSON/i }));
    await waitFor(() => {
      expect(createdDownloads.some((d) => d.content.includes('zero raw PII'))).toBe(true);
    });

    // Switch back to Text Diff before Clear Input so textarea is mounted
    fireEvent.click(screen.getByRole('tab', { name: /Text Diff/i }));

    // Clear Input resets state
    fireEvent.click(screen.getByRole('button', { name: /Clear Input/i }));
    const textarea = screen.getByPlaceholderText(/Paste raw logs/i) as HTMLTextAreaElement;
    expect(textarea.value).toBe('');
  });

  it('switches all 4 dashboards, toggles category filters, triggers Low-Risk tips, and runs Guard Probe', async () => {
    render(<App />);

    // Load Security Incident & .env sample
    const loadButtons = screen.getAllByRole('button', { name: /Load Sample/i });
    expect(loadButtons.length).toBeGreaterThan(0);
    fireEvent.click(loadButtons[loadButtons.length - 1]);

    // Switch dashboards: Photo / ID Shield, Charts, Table, By Type, Text Diff
    fireEvent.click(screen.getByRole('tab', { name: /Photo \/ ID Shield/i }));
    expect(screen.getByText(/Offline Photo & ID Shield/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Charts/i }));
    expect(screen.getByText(/Detected Data Breakdown by Category/i)).toBeTruthy();
    expect(screen.getByText(/Protection Coverage Mix/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /^Table$/i }));
    expect(screen.getByText(/Verification Proof/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /By Type/i }));
    expect(screen.getByText(/API Key \/ Secret/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Text Diff/i }));

    // Highlight PII sub-tab
    fireEvent.click(screen.getByRole('button', { name: /Highlight PII/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Edit$/i }));

    // Enter a single low-risk email and verify Low-Risk advice + strict mode button
    const textarea = screen.getByPlaceholderText(/Paste raw logs/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'hello world user@example.com' } });
    expect(screen.getByText(/Low risk:/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Tips/i }));
    expect(screen.getByText(/1\. Mask manually:/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Use Strict \[REDACTED\]/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Copy Safe Text/i })[0]);
    await waitFor(() => {
      expect(clipboardText).toBe('hello world [REDACTED]');
    });

    // Trigger Guard Probe in GuardSection -> BLOCKED ✓ feedback & incremented telemetry
    fireEvent.click(screen.getByRole('button', { name: /Trigger Guard Probe/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Private-Air Zero-Network Policy blocked fetch/i),
      ).toBeTruthy();
      expect(screen.getAllByText(/BLOCKED ✓/i).length).toBeGreaterThan(0);
    });

    // Mobile burger menu button opens & closes cleanly
    fireEvent.click(screen.getByRole('button', { name: /Open menu/i }));
    expect(screen.getByRole('dialog', { name: /Mobile navigation menu/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Close menu/i }));
    expect(screen.queryByRole('dialog', { name: /Mobile navigation menu/i })).toBeNull();
  });

  it('uploads an internet-style JSON user directory file and verifies phone/email masking', async () => {
    render(<App />);
    const fileInput = screen.getByLabelText(/Upload text or CSV file/i) as HTMLInputElement;

    const jsonSample = JSON.stringify(
      [
        {
          id: 1,
          name: 'Leanne Graham',
          email: 'Sincere@april.biz',
          phone: '+1-770-736-8031',
          ip: '192.168.42.10',
        },
        {
          id: 2,
          name: 'Ervin Howell',
          email: 'Shanna@melissa.tv',
          phone: '1-770-736-8031 x56442',
          ip: '10.20.30.40',
        },
      ],
      null,
      2,
    );

    const jsonFile = new File([jsonSample], 'internet-users-sample.json', {
      type: 'application/json',
    });
    fireEvent.change(fileInput, { target: { files: [jsonFile] } });

    await waitFor(() => {
      expect(screen.getAllByText('internet-users-sample.json').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('radio', { name: /Hide Completely/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Copy Safe Text/i })[0]);

    await waitFor(() => {
      expect(clipboardText).toContain('[REDACTED_EMAIL]');
      expect(clipboardText).toContain('[REDACTED_IP]');
      expect(clipboardText).toContain('[REDACTED_PHONE]');
    });

    // Test Custom Keyword input + Wrap toggle + Binary file warning
    const customInput = screen.getByPlaceholderText(/e\.g\. Aarav Sharma/i);
    fireEvent.change(customInput, { target: { value: 'Leanne Graham' } });
    fireEvent.click(screen.getByRole('button', { name: /Hide Term/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Remove custom term Leanne Graham/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /^Wrap$/i }));
    expect(screen.getByRole('button', { name: /^Wrapped$/i })).toBeTruthy();

    const pdfFile = new File(['%PDF-1.4'], 'sample-scan.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });
    expect(screen.getByRole('alert').textContent).toContain('binary file');
  });

  it('verifies UPI/IFSC live masking, Hero Protect Photo / ID CTA, and .png image routing', async () => {
    render(<App />);

    // 1. Live UI UPI + IFSC detection & masking
    const textarea = screen.getByPlaceholderText(/Paste raw logs/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, {
      target: { value: 'Send payment to aarav@okicici via SBIN0001234' },
    });
    expect(screen.getByRole('button', { name: /UPI\s*1/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /IFSC\s*1/i })).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: /Copy Safe Text/i })[0]);
    await waitFor(() => {
      expect(clipboardText).toBe('Send payment to [REDACTED_UPI] via [REDACTED_IFSC]');
    });

    // 2. Hero Protect Photo / ID button opens Photo / ID Shield
    fireEvent.click(screen.getByRole('button', { name: /Protect Photo \/ ID/i }));
    expect(screen.getByText(/Offline Photo & ID Shield/i)).toBeTruthy();

    // 3. Dropping/selecting a PNG routes straight to Photo / ID Shield without binary error
    fireEvent.click(screen.getByRole('tab', { name: /Text Diff/i }));
    const fileInput = screen.getByLabelText(/Upload text or CSV file/i) as HTMLInputElement;
    const pngFile = new File(['fake-png-bytes'], 'id-card-photo.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [pngFile] } });
    await waitFor(() => {
      expect(screen.getByText(/Offline Photo & ID Shield/i)).toBeTruthy();
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('starts the AI Voice Guide tour, switches Hinglish/English/Hindi, steps through, and restores UI on close', async () => {
    window.localStorage.clear();
    render(<App />);

    const guideBtn = screen.getByRole('button', { name: /Start AI Voice Guide/i });
    fireEvent.click(guideBtn);

    expect(screen.getByRole('region', { name: /AI Voice Guide controls/i })).toBeTruthy();
    expect(screen.getByText(/Step 1 of 7/i)).toBeTruthy();
    expect(screen.getByText(/Namaste! Main aapko 1 minute mein dikhata hoon/i)).toBeTruthy();

    // Switch language to English and verify caption updates
    fireEvent.click(screen.getByRole('button', { name: /^English$/i }));
    expect(await screen.findByText(/Hi there! Let me show you in one minute/i)).toBeTruthy();

    // Switch language to Hindi and verify caption updates
    fireEvent.click(screen.getByRole('button', { name: /^हिन्दी$/i }));
    expect(await screen.findByText(/नमस्ते! मैं आपको एक मिनट में दिखाता हूँ/i)).toBeTruthy();

    // Switch back to Hinglish, change speed, jump to next step
    fireEvent.click(screen.getByRole('button', { name: /^Hinglish$/i }));
    fireEvent.click(screen.getByRole('button', { name: '1.25x' }));
    fireEvent.click(screen.getByRole('button', { name: /Next step/i }));
    expect(await screen.findByText(/Step 2 of 7/i)).toBeTruthy();

    // Close guide and confirm UI returns cleanly
    fireEvent.click(screen.getByRole('button', { name: /Close AI Voice Guide/i }));
    expect(screen.queryByRole('region', { name: /AI Voice Guide controls/i })).toBeNull();
    expect(screen.getByRole('button', { name: /Start AI Voice Guide/i })).toBeTruthy();
  });
});
