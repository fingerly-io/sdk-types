import { describe, expectTypeOf, it } from 'vitest'

import type {
  CollectOptions,
  ConsentState,
  Continuity,
  FreshnessTicket,
  IdentifyOptions,
  EventState,
  IdentifyResult,
  IdentifyRisk,
  IdentifySubmission,
  IdentifyVisitor,
  IncognitoDetection,
  NativeIdentifyResult,
  RiskSignal,
  SessionSeal,
  SignalReport,
  SuspectLevel,
  TicketRequest,
} from '../src/index.js'

describe('the identify result', () => {
  it('groups the answer into visitor and risk', () => {
    expectTypeOf<IdentifyResult>().toEqualTypeOf<{
      requestId: string
      state: EventState | (string & {})
      duplicate: boolean
      visitor: IdentifyVisitor
      risk: IdentifyRisk | null
    }>()
    expectTypeOf<IdentifyVisitor>().toEqualTypeOf<{
      id: string | null
      identifiable: boolean
      isNew: boolean
      confidence: number
    }>()
    expectTypeOf<IdentifyRisk>().toEqualTypeOf<{
      score: number
      level: SuspectLevel | (string & {})
    }>()
  })

  it('gives a native result the same fields and the report', () => {
    expectTypeOf<NativeIdentifyResult>().toMatchTypeOf<IdentifyResult>()
    expectTypeOf<NativeIdentifyResult['visitor']>().toEqualTypeOf<IdentifyVisitor>()
    expectTypeOf<NativeIdentifyResult['risk']>().toEqualTypeOf<IdentifyRisk | null>()
    expectTypeOf<NativeIdentifyResult['report']>().toEqualTypeOf<SignalReport>()
  })

  it('keeps the threshold, the triggers and the reason off the client', () => {
    expectTypeOf<IdentifyRisk>().not.toHaveProperty('threshold')
    expectTypeOf<IdentifyResult>().not.toHaveProperty('triggers')
    expectTypeOf<IdentifyResult>().not.toHaveProperty('reason')
    expectTypeOf<NativeIdentifyResult>().not.toHaveProperty('triggers')
    expectTypeOf<NativeIdentifyResult>().not.toHaveProperty('reason')
    expectTypeOf<IdentifyResult>().not.toHaveProperty('visitorId')
    expectTypeOf<IdentifyResult>().not.toHaveProperty('suspectScore')
    expectTypeOf<SignalReport>().not.toHaveProperty('tiers')
  })
})

describe('v3 public options', () => {
  it('removes tiers and submit while exposing incognitoDetection', () => {
    expectTypeOf<IdentifyOptions>().not.toHaveProperty('tiers')
    expectTypeOf<IdentifyOptions>().not.toHaveProperty('submit')
    expectTypeOf<CollectOptions>().not.toHaveProperty('tiers')
    expectTypeOf<CollectOptions>().not.toHaveProperty('submit')
    expectTypeOf<IdentifyOptions['incognitoDetection']>().toEqualTypeOf<IncognitoDetection | undefined>()
    expectTypeOf<CollectOptions['incognitoDetection']>().toEqualTypeOf<IncognitoDetection | undefined>()
    expectTypeOf<IncognitoDetection>().toEqualTypeOf<'standard' | 'extended'>()
  })
})

describe('v3 submission envelope and risk signal catalogue', () => {
  it('requires v: 3 and consent beside sdk and signals', () => {
    expectTypeOf<IdentifySubmission['v']>().toEqualTypeOf<3>()
    expectTypeOf<IdentifySubmission['consent']>().toEqualTypeOf<ConsentState>()
    expectTypeOf<IdentifySubmission>().not.toHaveProperty('token')
    expectTypeOf<IdentifySubmission>().not.toHaveProperty('attest')

    // @ts-expect-error consent and v are required
    const invalid: IdentifySubmission = {
      sdk: { platform: 'web', version: '0.3.0' },
      signals: {} as IdentifySubmission['signals'],
    }
    void invalid
  })

  it('includes all orthogonal v3 risk signals from v3-manifest.json and openapi.json', () => {
    const v3Signals = [
      'attestation_failed',
      'attestation_downgrade',
      'device_inconsistent',
      'report_incomplete',
      'probe_errors',
      'tampering',
      'custom_root_ca',
      'secondary_user_profile',
      'instrumentation',
      'mitm_attack',
      'root_apps',
      'jailbreak',
      'app_cloner',
      'emulator',
      'simulator',
      'incognito',
      'private_recurrence',
      'automation',
      'fetch_metadata_missing',
      'web_ticket_missing',
      'web_ticket_invalid',
      'antidetect_browser',
      'fingerprint_suppressed',
      'embedded_web_view',
    ] as const satisfies readonly RiskSignal[]

    expectTypeOf<(typeof v3Signals)[number]>().toMatchTypeOf<RiskSignal>()
  })
})

describe('web freshness ticket', () => {
  it('carries an optional ticket on the submission', () => {
    expectTypeOf<IdentifySubmission['ticket']>().toEqualTypeOf<string | undefined>()
  })

  it('posts op ticket with the web sdk block', () => {
    expectTypeOf<TicketRequest['op']>().toEqualTypeOf<'ticket'>()
    expectTypeOf<TicketRequest['v']>().toEqualTypeOf<3>()
    expectTypeOf<TicketRequest['sdk']['platform']>().toEqualTypeOf<'web'>()
    expectTypeOf<FreshnessTicket>().toEqualTypeOf<{
      ticket: string
      expires_at: string
      pow_bits?: number
      wait_ms?: number
    }>()
  })

  it('carries an optional proof of work next to the ticket', () => {
    expectTypeOf<IdentifySubmission['ticket_pow']>().toEqualTypeOf<string | undefined>()
  })
})

describe('web session seal', () => {
  it('names the three continuity modes', () => {
    expectTypeOf<Continuity>().toEqualTypeOf<'none' | 'session' | 'device'>()
  })

  it('carries only the session mode and an optional seal on the submission', () => {
    expectTypeOf<IdentifySubmission['continuity']>().toEqualTypeOf<'session' | 'device' | undefined>()
    expectTypeOf<IdentifySubmission['seal']>().toEqualTypeOf<string | undefined>()
  })

  it('never puts a seal or a continuity mode on a ticket request', () => {
    expectTypeOf<TicketRequest>().not.toHaveProperty('seal')
    expectTypeOf<TicketRequest>().not.toHaveProperty('continuity')
  })

  it('reads next_seal as a seal and its expiry', () => {
    expectTypeOf<SessionSeal>().toEqualTypeOf<{ seal: string; expires_at: string }>()
  })
})
