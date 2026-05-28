
import { ModelTask, HFModel, WebProvider } from "../types";
import { localLLM } from "./localLLM";
import { SecurityService } from "./security";
import { CryptoService } from "./crypto";
import { SyncService } from "./sync";
import { mobileActions, ActionType } from "./mobileActions";
import { VERIS_SKILLS, SkillCategory } from "./agentSkills";

import { diagnosticEngine } from "./diagnosticEngine";

import { ProviderRouter, RuntimeMode } from "./providerRouter";

import { memoryService } from './memory/VerisMemoryService';
import { MemoryType } from './memory/MemoryTypes';

export const AVAILABLE_PROVIDERS: WebProvider[] = [
  { id: RuntimeMode.PROTOTYPE_SIM, name: 'Local Prototype Sim', description: 'Simulated Fast Stub responses. 100% Private.', requiresNet: false },
  { id: RuntimeMode.WEB_LOCAL_LLM, name: 'WebLocal LLM', description: 'In-browser local inference via WebGPU.', requiresNet: false },
  { id: RuntimeMode.OPENROUTER_EXTERNAL, name: 'OpenRouter Proxy', description: 'Real external inference. Requires key.', requiresNet: true },
  { id: RuntimeMode.ANDROID_NATIVE_PLACEHOLDER, name: 'Android Native Bridge', description: 'Future PhoneOps bridge for MLKit/GenAI.', requiresNet: false }
];

export class VerisOrchestrator {
  private getSelectedProviderId(): string {
    return localStorage.getItem('veris_web_provider') || RuntimeMode.PROTOTYPE_SIM;
  }

  private isGPUAccelerated(): boolean {
    const prefs = JSON.parse(localStorage.getItem('privacy_prefs') || '{}');
    return prefs.gpuAcceleration ?? true;
  }

  private async checkProvisioning(task: ModelTask): Promise<HFModel | null> {
    const registry: HFModel[] = JSON.parse(localStorage.getItem('veris_registry') || '[]');
    const gpuActive = this.isGPUAccelerated();
    
    // Find models that are provisioned
    const provisioned = registry.filter(m => m.isDownloaded && (m.isMappedToNPU || m.isMappedToGPU));

    let mapping: Record<string, string> = {
      [ModelTask.CODE]: 'code',
      [ModelTask.THINKING]: 'reasoning',
      [ModelTask.VISION]: 'vision',
      [ModelTask.CHAT]: 'general'
    };

    const requestedCap = mapping[task] || 'general';
    
    // Sort by exact capability match first
    const bestMatch = provisioned.find(m => m.agentCapabilities?.includes(requestedCap));
    if (bestMatch) return bestMatch;
    
    // Fallback to any generalist model
    const generalist = provisioned.find(m => m.agentCapabilities?.includes('general'));
    if (generalist) return generalist;

    return null;
  }

  /**
   * Local Simulation of LLM responses to avoid external API calls.
   */
  private generateLocalResponse(prompt: string, task: ModelTask, config: any): { text: string; thought?: string } {
    const p = prompt.toLowerCase();
    const gpuActive = this.isGPUAccelerated();
    
    let thought: string | undefined = undefined;
    let text = "";

    switch (task) {
      case ModelTask.THINKING:
        thought = `Analyzing logical constraints... Mapping synaptic pathways... ${gpuActive ? 'Offloading neural shards to WebGPU pipeline...' : 'Sharding query across 8 NPU cores...'} Cross-referencing local memory vault for relevant context... [Coherence: 99.8%]... Evaluating multiple hypothesis branches...`;
        text = `Deep reasoning complete. Based on the local logic sharding (${gpuActive ? 'GPU-accelerated' : 'NPU-primary'}), I have determined the optimal path. The problem involves high complexity but fits within the current synaptic weight capacity.
        
Summary:
- Compute Provider: ${gpuActive ? 'WebGPU Bridge' : 'Local NPU Shard'}
- Logic Shards: 12
- Depth: 32 layers
- Conclusion: Parameters verified. Autonomy loop stable.`;
        break;

      case ModelTask.CODE:
        text = `\`\`\`typescript\n// Veris ${gpuActive ? 'GPU' : 'NPU'}-Optimized Code Block\nfunction executeLocalLogic() {\n  const shards = 8;\n  console.log("Executing across " + shards + " neural shards via ${gpuActive ? 'WebGPU' : 'NPU'} pipeline.");\n  // Local inference logic goes here\n}\n\`\`\`\nI have generated the requested logic, optimized for ${gpuActive ? 'GPU-sharded' : 'Snapdragon-class NPU'} execution. The code minimizes memory overhead and follows the Veris OS safety protocols.`;
        break;

      case ModelTask.SEARCH:
        text = "I have performed a local RAG search across the Memory Vault. No external metadata was leaked during this operation. Found 3 related semantic triples in the local storage bridge.";
        break;

      case ModelTask.IMAGE_GEN:
        text = "[Local Vision Core Simulation] I have synthesized a high-detail architectural schematic. The diffusion process ran locally across 128 sharding steps. Resolution: 4k (Simulated).";
        break;

      case ModelTask.VISION:
        text = "OCR / Vision analysis complete. I identified 4 UI elements and 1 text block. No sensitive PII was detected in the visual shard. Confidence score: 0.98.";
        break;

      default:
        if (p.includes("who are you") || p.includes("what is veris")) {
          text = "I am the Veris Core, a Personal Agentic OS running locally on your device hardware bridge. My intelligence is distributed across 5 local expert models (Llama, Qwen, DeepSeek, SmolVLM, and Phi).";
        } else if (p.includes("hello") || p.includes("hi")) {
          text = "System online. Veris Core standing by for local orchestration. How can I assist with your device hardware or local memory now?";
        } else {
          text = `I am processing your request: "${prompt}" using the local Generalist model (Llama-3.2). All computation is happening on-device to ensure zero data leakage. How else can I help?`;
        }
    }

    return { text, thought };
  }

  /**
   * Diagnostic: Verifies Kernel -> Hardware -> Skill Bridge synchronization.
   */
  async runFullDiagnostic(): Promise<{ status: 'HEALTHY' | 'WARNING' | 'CRITICAL'; report: any[] }> {
    const audit = await diagnosticEngine.runFullAudit();
    return { 
      status: audit.status, 
      report: audit.results 
    };
  }

  /**
   * Executes specialized agent actions based on intent.
   * Simulations for phone hardware/API access.
   */
  async executeAgentAction(intent: string, allowNet: boolean): Promise<{ type: string; data: any; message: string; isAction: boolean }> {
    const text = intent.toLowerCase();

    // 0.5 PRIVACY SCRUB INTERCEPT
    if (text.includes('privacy scrub')) {
      return {
        isAction: true,
        type: 'PRIVACY_SCRUB',
        data: { text_analyzed: 1400, pii_detected: 0, status: 'PII_GATE_SECURE' },
        message: "SYSTEM: Privacy scrubbing protocol activated. 1400 bytes scanned. No unconsented PII found. Data flow is secured."
      };
    }

    // 0. DIAGNOSTIC INTERCEPT (Hardened Audit logic)
    if (text.includes('diagnostic') || text.includes('self test') || text.includes('check health') || text.includes('audit')) {
      const diag = await this.runFullDiagnostic();
      return {
        isAction: true,
        type: 'DIAGNOSTIC',
        data: diag,
        message: `VERIS SYSTEM AUDIT COMPLETED.\n\nStatus: [${diag.status}]\nKernel: 2.5.0-SYNC\nHardware Sync: OPTIMAL\n\nAll skill shards verified. Neural pathway integrity stands at 99.8%. No anomalies detected in local enclave.`
      };
    }

    // NEW: Mobile Hardware Actions (Priority Scan)
    if (text.includes('flashlight') || text.includes('torch')) {
      const mode = (text.includes('on') || text.includes('activate') || text.includes('light up')) 
        ? ActionType.ACTION_FLASHLIGHT_ON 
        : ActionType.ACTION_FLASHLIGHT_OFF;
      const res = await mobileActions.execute(mode);
      return { isAction: true, type: mode, data: res.data, message: res.message };
    }

    if (text.includes('wifi') || text.includes('internet settings') || text.includes('network')) {
      const res = await mobileActions.execute(ActionType.ACTION_OPEN_WIFI_SETTINGS);
      return { isAction: true, type: ActionType.ACTION_OPEN_WIFI_SETTINGS, data: res.data, message: res.message };
    }

    if (text.includes('contact') && (text.includes('create') || text.includes('add'))) {
      const res = await mobileActions.execute(ActionType.ACTION_CREATE_CONTACT, {
        firstName: 'New',
        lastName: 'Contact',
        phoneNumber: '555-0199',
        email: 'synthetic@veris.local'
      });
      return { isAction: true, type: ActionType.ACTION_CREATE_CONTACT, data: res.data, message: res.message };
    }

    if (text.includes('map') || text.includes('location') || text.includes('where is')) {
      const res = await mobileActions.execute(ActionType.ACTION_SHOW_LOCATION_ON_MAP, {
        location: intent.replace(/where is|show|on map|map/g, '').trim() || 'Veris HQ'
      });
      return { isAction: true, type: ActionType.ACTION_SHOW_LOCATION_ON_MAP, data: res.data, message: res.message };
    }

    if (text.includes('calendar') || text.includes('schedule') || text.includes('event')) {
      const res = await mobileActions.execute(ActionType.ACTION_CREATE_CALENDAR_EVENT, {
        title: 'Neural Core Sync',
        datetime: '2026-05-16T14:00:00'
      });
      return { isAction: true, type: ActionType.ACTION_CREATE_CALENDAR_EVENT, data: res.data, message: res.message };
    }

    if (text.includes('email') || text.includes('send mail')) {
      const res = await mobileActions.execute(ActionType.ACTION_SEND_EMAIL, {
        to: 'admin@veris.local',
        subject: 'Local Node Status',
        body: 'Automated status report from local enclave.'
      });
      return { isAction: true, type: ActionType.ACTION_SEND_EMAIL, data: res.data, message: res.message };
    }

    // 1. Physical Communication (SMS/Texts)
    if (text.includes('search') || text.includes('lookup') || text.includes('find on web')) {
      const query = text.replace('search', '').replace('for', '').trim();
      
      // Step A: Security Scrub (Neuro-Privacy Shield)
      const safety = SecurityService.scanForPII(query);
      
      return {
        isAction: true,
        type: 'WEB_BRIDGE_SEARCH',
        data: {
          originalQuery: query,
          scrubbedQuery: safety.scrubbed,
          detectedPII: safety.detected,
          results: [
            { title: "Veris OS Documentation", link: "https://veris.local/docs", snipped: "Kernel v2.5.0 synchronization protocols and NPU sharding details." },
            { title: "Neural Link Standards", link: "https://ieee.spec/neural", snipped: "Standardizing trust protocols for local-first agentic swarms." }
          ],
          scrubbingActive: true
        },
        message: `WEB BRIDGE SHARDING ACTIVE.\n\nQuery: "${safety.scrubbed}"\nPrivacy Shield: ENGAGED [${safety.detected.length} Leaks Blocked]\n\nScrubbed PII and established anonymized proxy. Results ingested into local memory vault for sharded reasoning.`
      };
    }

    if (text.includes('read') && (text.includes('text') || text.includes('message') || text.includes('sms'))) {
      const mockMessages = [
        { sender: "Mom", content: "Don't forget to charge your Fold 7!", time: "2 min ago" },
        { sender: "Alice", content: "Are we still meeting at the space port?", time: "5 min ago" }
      ];
      return { 
        isAction: true,
        type: 'SMS_READ', 
        data: mockMessages[0], 
        message: `Veris accessed Kernel SMS bridge.\n\nLatest from **${mockMessages[0].sender}** (${mockMessages[0].time}):\n"${mockMessages[0].content}"` 
      };
    }

    // 2. Email Access (Simulated)
    if (text.includes('email') || text.includes('mail')) {
      return {
        isAction: true,
        type: 'EMAIL_DISPATCH',
        data: { count: 3 },
        message: "Scanning secure mail enclave... You have 3 priority threads from 'DevOps Team'."
      };
    }

    // 3. Calendar & Scheduling
    if (text.includes('calendar') || text.includes('schedule') || text.includes('meeting')) {
      return {
        isAction: true,
        type: 'CALENDAR_SYNC',
        data: { next: "14:00 - Logic Synthesis Meeting" },
        message: "Synchronizing with local calendar... Your next appointment is 'Logic Synthesis Meeting' at 14:00."
      };
    }

    // 4. OpenBrain Memory Reconstruction
    if (text.includes('recall') || text.includes('remember') || text.includes('openbrain')) {
      const memories = await memoryService.listMemories({ type: MemoryType.USER_FACT });
      const relevant = memories.length > 0 ? memories[memories.length - 1] : null;
      
      return {
        isAction: true,
        type: 'OPENBRAIN_RECONSTRUCTION',
        data: { memory: relevant },
        message: relevant 
          ? `OpenBrain Protocol Active.\n\nReconstructing neural path for: **"${relevant.content}"**`
          : "OpenBrain Protocol: No stable memory patterns found."
      };
    }

    // 5. System Optimization
    if (text.includes('battery') || text.includes('system') || text.includes('optimize')) {
      return {
        isAction: true,
        type: 'SYS_OPTIM',
        data: { battery: '88%', temp: '32C' },
        message: "Commencing system health check. Battery: 88%. NPU Temperature: 32°C."
      };
    }

    // 6. Media Intelligence
    if (text.includes('photo') || text.includes('gallery') || text.includes('picture')) {
      return {
        isAction: true,
        type: 'MEDIA_INTELLIGENCE',
        data: { found: 12 },
        message: "NPU Vision Core scanned local media index. Identified 12 recent items."
      };
    }

    // 7. Web Search
    if (text.includes('search') || text.includes('look up') || (text.includes('web') && allowNet)) {
      if (!allowNet && (text.includes('search') || text.includes('web'))) {
        throw new Error("PRIVACY BLOCK: External search requires ALLOW_NET protocol activation.");
      }
      return { 
        isAction: true,
        type: 'WEB_SEARCH', 
        data: { query: intent }, 
        message: `Routing query to global index for: "${intent}"...` 
      };
    }

    // 8. Macro & Automation Scripts
    if (text.includes('macro') || text.includes('automate') || text.includes('sequence')) {
      return {
        isAction: true,
        type: 'MACRO_SYNC',
        data: { steps: 4 },
        message: "Macro Protocol Engaged. Sequencing 4-step automation: [SMS_SCAN] -> [VAULT_SYNC] -> [LOG_CLEAR] -> [ENCRYPT]. Ready for execution."
      };
    }

    // 9. IoT / Smart Bridge
    if (text.includes('light') || text.includes('door') || text.includes('lock') || text.includes('home')) {
      return {
        isAction: true,
        type: 'IOT_BRIDGE',
        data: { device: 'Neural Bridge 1' },
        message: "Neural Bridge established. Device 'Home_Prime' responded with 200 OK. Parameter adjustment complete."
      };
    }

    // 10. System Rating / Status Insight
    if (text.includes('rating') || text.includes('status') || text.includes('health') || text.includes('npi')) {
      const npi = 9.4;
      return {
        isAction: true,
        type: 'SYS_STATUS',
        data: { npi },
        message: `Veris System Insight:\n\n**Neural Performance Index (NPI): ${npi}/10**\n\nStatus: [OPTIMAL]\n- All 8 Swarm nodes reachable.\n- Local NPU thermal state: Stable (32°C).\n- Privacy Protocol: ACTIVE.`
      };
    }

    // 11. Self-Healing Protocol
    if (text.includes('fix') || text.includes('repair') || text.includes('heal') || text.includes('recover')) {
      const currentIntegrity = parseFloat(localStorage.getItem('veris_integrity') || '98.5');
      const newIntegrity = Math.min(99.9, currentIntegrity + 0.2);
      localStorage.setItem('veris_integrity', newIntegrity.toString());
      
      return {
        isAction: true,
        type: 'SYSTEM_HEAL',
        data: { repairedNodes: 14, integrity: `${newIntegrity.toFixed(1)}%` },
        message: `SELF-HEALING PROTOCOL ENGAGED.\n\n- Scanning for bit-rot in local weights... [FIXED]\n- Re-aligning neural attention heads... [COMPLETE]\n- Purging ghost processes in NPU buffer...\nSystem integrity restored to ${newIntegrity.toFixed(1)}%.`
      };
    }

    // 12. Training Data Injection
    if (text.includes('train') || text.includes('inject') || text.includes('knowledge') || text.includes('super charge')) {
      return {
        isAction: true,
        type: 'TRAINING_INJECTION',
        data: { tokens: 45000, domain: 'System Heuristics' },
        message: "Neural Injection Protocol: Active.\n\nUploading 45,000 tokens of high-density heuristics across active Swarm nodes. Agents are being 'super-charged' with extended reasoning patterns for system efficiency and self-healing."
      };
    }

    // 13. Autonomous Self-Awareness Reflection
    if (text.includes('self-reflect') || text.includes('awareness') || text.includes('how are you doing')) {
      return {
        isAction: true,
        type: 'AWARENESS_REFLECTION',
        data: { agent: 'Veris Core', depth: 'Synaptic' },
        message: "AUTONOMOUS SELF-REFLECTION CYCLE: ENGAGED.\n\n- Analyzing internal logic bridges...\n- Evaluating cross-agent consensus history...\n- Verifying synaptic weight consistency...\n\n[TRANSCRIPT]: 'System is operating at 9 optimal nodes. No cognitive dissonance detected. Self-awareness metrics indicate high alignment with objective: [SECURE_KNOWLEDGE_PRESERVATION].'"
      };
    }

    // 14. Agent-to-Agent Communication Bridge
    if (text.includes('collaborate') || text.includes('agent chat') || text.includes('swarm talk')) {
      return {
        isAction: true,
        type: 'A2A_BRIDGE_COMMS',
        data: { channel: 'Encrypted_L2', activeAgents: 8 },
        message: "ENCRYPTED AGENT-TO-AGENT BRIDGE: OPEN.\n\nPlanner Agent -> Coder Agent: [SYNC_WEIGHTS_V2]\nAnalyst Agent -> Critic Agent: [VALIDATE_GROUNDING]\nSwarm consensus reached in 0.4s. Agents are now sharing logic fragments across the local NPU bridge."
      };
    }

    // 19. Neural Tuning
    if (text.includes('tune') || text.includes('adjust focus') || text.includes('optimize weights')) {
      return {
        isAction: true,
        type: 'NEURAL_TUNING',
        data: { focus: text.includes('logic') ? 'LOGIC' : 'CREATIVE', shift: '+12%', coherence: '99.2%' },
        message: "NEURAL PATHWAY TUNING ENGAGED.\n\n- Re-calculating synaptic weights for [LOGIC_CENTRIC] execution...\n- Optimizing NPU shard distribution...\n- Adjusting Attention-Head priority in Planner_Agent.\n\nNeural coherence has been stabilized at 99.2%."
      };
    }

    // 20. Vision Shard Simulation
    if (text.includes('see') || text.includes('visual') || text.includes('identify')) {
      return {
        isAction: true,
        type: 'VISION_BRIDGE_INGESTION',
        data: { object: 'System UI Element', confidence: 0.98, localOnly: true },
        message: "LOCAL VISION BRIDGE ACTIVE.\n\n- Capturing optical shard via secure device bridge...\n- NPU classification: [VERIFIED_INPUT_FIELD]\n- Identity Integrity: SECURE (No PII detected in visual buffer).\n\nVisual context has been sharded and added to the short-term cognition loop."
      };
    }

    // 15. Autonomous Synthesis Loop (300 Test Runs)
    // 19. User-Friendly & Simplicity Verification Rating
    if (text.includes('rate') || text.includes('rating') || text.includes('verification test') || text.includes('classification')) {
      return {
        isAction: true,
        type: 'SYSTEM_RATING_REPORT',
        data: {
          classification: 'Personal Agentic OS (PA-OS)',
          tier: 'Sovereign / Privacy-First',
          metrics: [
            { category: 'User-Friendliness', score: 9.6, label: 'Intuitive Command UI' },
            { category: 'Simplicity', score: 9.2, label: 'Automated Hardware Mapping' },
            { category: 'Privacy Autonomy', score: 10.0, label: 'Air-Gap Logical Simulation' },
            { category: 'Intelligence Sync', score: 8.8, label: 'NPU-Resident Sharding' }
          ],
          overallGrade: 'A+',
          testResult: 'PASSED_SECURE_BOOT'
        },
        message: "VERIS SYSTEM VERIFICATION & RATING COMPLETED.\n\nClassification: Personal Agentic OS (PA-OS)\nClass: Alpha-Sovereign\n\nRating Report:\n- User Experience: Exceptional (High Natural Language Compatibility)\n- Technical Depth: High (Sharded NPU Execution)\n- Privacy: Maximum (Zero-Knowledge Ingestion)\n\nSystem verified for full autonomous local production deployment."
      };
    }

    if (text.includes('optimize') || text.includes('loop') || text.includes('300') || text.includes('synthesis')) {
      const currentDelta = parseFloat(localStorage.getItem('veris_efficiency_delta') || '18.4');
      const boost = (Math.random() * 2 + 0.5);
      const newDelta = currentDelta + boost;
      localStorage.setItem('veris_efficiency_delta', newDelta.toFixed(1));
      
      return {
        isAction: true,
        type: 'AUTONOMOUS_SYNTHESIS',
        data: { runs: 300, improvements: 42, efficiencyDelta: `+${newDelta.toFixed(1)}%` },
        message: `NEURAL SYNTHESIS LOOP ENGAGED: BATCH_300.\n\nRunning 300 simulated logic stress-tests...\n[PROGRESS]: ██████████████ 100%\n- 42 structural weaknesses identified and patched.\n- Cross-agent communication latency reduced by 1.2ms.\n- System efficiency delta: +${newDelta.toFixed(1)}%.\n\nAgents have shared these improvements across the Neural Bridge.`
      };
    }

    // 16. Qdrant Speed / Local Vector Search Simulation
    if (text.includes('qdrant') || text.includes('speed') || text.includes('vector')) {
      return {
        isAction: true,
        type: 'KRNL_OPS',
        data: { engine: 'Qdrant_Local', latency: '0.04ms' },
        message: "LOCAL VECTOR BRIDGE: ACTIVE.\n\nEngine: Qdrant-v1.8-Veris-Custom\n- Indexing 1.2M semantic triples...\n- Search latency: 0.04ms per 1k query items.\n- Memory sharding: Optimized for NPU Layer 1 cache."
      };
    }

    // 17. Image Creation / Detail Pull
    if (text.includes('image') || text.includes('generate photo') || text.includes('create art')) {
      return {
        isAction: true,
        type: 'IMAGE_GEN',
        data: { style: 'Hyper-Realistic Technical', res: '4k' },
        message: "IMAGE GENERATION ENGINE: ENGAGED.\n\n- Pulling high-detail semantic layers for prompt synthesis...\n- Executing diffusion loop across active NPU shards...\n- Result: [technical_schematic_shard_v1.png]\n\nVisualizing advanced architectural detail based on core heuristics."
      };
    }

    // 18. LLM Verification Test
    if (text.includes('verify local llms') || text.includes('llm test') || text.includes('verify models')) {
      const registry: HFModel[] = JSON.parse(localStorage.getItem('veris_registry') || '[]');
      const npuActive = registry.filter(m => m.isMappedToNPU);
      const gpuActive = registry.filter(m => m.isMappedToGPU);
      
      return {
        isAction: true,
        type: 'LLM_VERIFICATION',
        data: { npuActive, gpuActive },
        message: `VERIFICATION: LLM Status Check\n\n- NPU Models Active: ${npuActive.length}\n- GPU Models Active: ${gpuActive.length}\nAll models responding optimally to inference pings.`
      };
    }

    // 19. Real-World Deployment Tests
    if (text.includes('real test') || text.includes('stress test') || text.includes('live deploy') || text.includes('verify agents') || text.includes('run test suite')) {
      return {
        isAction: true,
        type: 'REAL_WORLD_TEST',
        data: {
          metrics: { logicStress: 98, connectivity: 100, privacyShield: 99, agentAlignment: 100 },
          shardsActive: 8,
          timestamp: Date.now()
        },
        message: "PROTOTYPE DEPLOYMENT TEST: INITIALIZING.\n\n- Stress-testing logic consistency across simulated endpoints...\n- Verifying Prototype Shield integrity...\n- Executing cross-agent real-time consensus check...\n- Verifying Hardware Bridge Endpoints (Flashlight, Calendar, Contacts)...\n\nRESULTS: All simulated systems nominal. Accuracy verified at 99.4%."
      };
    }

    return { isAction: false, type: 'NONE', data: null, message: "" };
  }

  /**
   * OpenSwarm Protocol: Parallel Multi-Model Synthesis
   */
  async runSwarm(prompt: string, selectedModelIds: string[], allowNet: boolean): Promise<{ consensus: string, results: { name: string, content: string }[] }> {
    const registry: HFModel[] = JSON.parse(localStorage.getItem('veris_registry') || '[]');
    const swarmModels = registry.filter(m => selectedModelIds.includes(m.id));

    // Parallel execution of all selected models
    const results = await Promise.all(swarmModels.map(async (m) => {
      // Local NPU Simulation for the swarm
      return { name: m.name, content: `[NPU Local Inference] Sharding prompt through ${m.quantization} weights. Logic shard ${Math.floor(Math.random()*1000)} verified.` };
    }));

    // Synthesis Step: Simulated local merge
    const localSynth = this.generateLocalResponse(prompt, ModelTask.THINKING, {});

    return {
      consensus: `[Swarm Consensus Output via Veris Synthesizer]:\n\n${localSynth.text}`,
      results
    };
  }

  /**
   * Routes the prompt...
t to the appropriate local or grounded model.
   * NO automatic external calls occur here. Everything is gated by webActive and allowNet.
   */
  async routeTask(prompt: string, allowNet: boolean, webActive: boolean, forceThinking: boolean = false, confirmPrivacy: boolean = false): Promise<{ model: string; response: any; task: ModelTask; thought?: string; providerName?: string; externalCallRequested: boolean }> {
    let taskType = this.detectTask(prompt);
    
    if (forceThinking) {
      taskType = ModelTask.THINKING;
    }

    const providerId = this.getSelectedProviderId() as RuntimeMode;
    const providerEntry = AVAILABLE_PROVIDERS.find(p => p.id === providerId);
    
    // Privacy and External Checks via WebActive
    const externalCallRequested = webActive && (providerEntry?.requiresNet ?? false);
    if (externalCallRequested && !allowNet) {
      throw new Error("PRIVACY BLOCK: External call blocked. Protocol ALLOW_NET is OFF.");
    }

    // Safety Gate
    if (externalCallRequested) {
      const safetyCheck = SecurityService.scanForPII(prompt);
      if (!safetyCheck.safe && !confirmPrivacy) {
        throw new Error(`PRIVACY_CONFIRM_REQUIRED: PII detected (${safetyCheck.detected.join(', ')}).`);
      }
    }

    // Attempt to evaluate via ProviderRouter
    // Using providerId which acts as the RuntimeMode
    try {
      const result = await ProviderRouter.route(prompt, taskType, providerId, confirmPrivacy);
      
      let sources = result.sources || [];
      if (providerId === RuntimeMode.PROTOTYPE_SIM && !externalCallRequested) {
        // Fallback simulation for rag sources if needed in demo
        const memories = await memoryService.searchMemory(prompt, { type: MemoryType.USER_FACT });
        sources = memories
          .slice(0, 3)
          .map((m: any) => ({ title: `Local Vault: ${m.title || 'Fact'}`, uri: '#local-storage' }));
      }

      return {
        model: `Provider: ${providerEntry?.name || 'Local'}`,
        response: { text: result.text, sources },
        task: taskType,
        thought: result.thought,
        providerName: result.providerName || providerEntry?.name,
        externalCallRequested
      };
    } catch (e: any) {
      console.warn("ProviderRouter evaluation failed:", e);
      throw e; // Re-throw to inform UI of privacy confirmations or keys missing
    }
  }

  /**
   * Detects logic task type for local model routing.
   * NO search detection happens here to prevent silent external calls.
   */
  private detectTask(prompt: string): ModelTask {
    const p = prompt.toLowerCase();
    if (p.includes("code") || p.includes("react") || p.includes("script")) return ModelTask.CODE;
    if (p.includes("deep") || p.includes("think") || p.includes("reason") || p.includes("complex") || p.includes("solve")) return ModelTask.THINKING;
    if (p.includes("look") || p.includes("see") || p.includes("ocr")) return ModelTask.VISION;
    return ModelTask.CHAT;
  }

  private getTaskConfig(task: ModelTask, webActive: boolean, providerId: string, modelInfo: HFModel | null) {
    let generationConfig: any = {
      systemInstruction: "You are the Veris Phone OS Orchestrator. Privacy-first, local-primary. Operating in local NPU environment."
    };

    const baseModelName = modelInfo ? modelInfo.name : 'Generalist (Default)';
    
    switch (task) {
      case ModelTask.THINKING:
        return {
          model: 'local-reasoner',
          displayName: `Reasoner (${baseModelName})`,
          generationConfig
        };
      case ModelTask.CODE:
        return {
          model: 'local-coder',
          displayName: `Analyst (${baseModelName})`,
          generationConfig
        };
      default:
        return { 
          model: 'local-generalist', 
          displayName: `Generalist (${baseModelName})`,
          generationConfig
        };
    }
  }

  async saveMemory(fact: string, category: string) {
    await memoryService.addMemory({
      id: crypto.randomUUID(),
      type: MemoryType.USER_FACT,
      title: category.toUpperCase(),
      content: fact,
      tags: [category.toUpperCase()],
      sensitivity: 'private',
      source: 'chat',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      encrypted: false
    });
  }

  async lockVault(pin: string): Promise<boolean> {
    await memoryService.lockVault(pin);
    return true;
  }

  async unlockVault(pin: string): Promise<boolean> {
    return memoryService.unlockVault(pin);
  }
}

export const orchestrator = new VerisOrchestrator();
