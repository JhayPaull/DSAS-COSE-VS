/**
 * TCC-VMS Frontend Mock API & Offline Service Worker Simulation
 * Allows 100% standalone frontend development without requiring backend server, Firebase, or external database.
 */

(function () {
  'use strict';

  // Flag to enable/disable mock mode (Default: TRUE for frontend-only focus)
  window.FRONTEND_MOCK_MODE = true;

  const STORAGE_KEY = 'tcc_vms_mock_db_v1';

  // Seed Data
  const DEFAULT_DB = {
    users: {
      'student@tcc.edu.ph': {
        id: 'usr_student_01',
        student_id: '2024-00101',
        full_name: 'Datu Aldrin Macabale',
        email: 'student@tcc.edu.ph',
        department: 'College of Information Technology',
        year_level: '3rd Year',
        role: 'voter', // Maps to student role
        avatar: 'https://ui-avatars.com/api/?name=Aldrin+Macabale&background=800000&color=d4af37'
      },
      'admin@tcc.edu.ph': {
        id: 'usr_admin_01',
        student_id: 'COMELEC-ADMIN-01',
        full_name: 'COMELEC Commissioner Admin',
        email: 'admin@tcc.edu.ph',
        department: 'Student Electoral Commission',
        year_level: 'Faculty Advisor',
        role: 'admin',
        avatar: 'https://ui-avatars.com/api/?name=COMELEC+Admin&background=1e3a8a&color=ffffff'
      },
      'cose@tcc.edu.ph': {
        id: 'usr_cose_01',
        student_id: '2023-00441',
        full_name: 'Christian Dave Gonzales',
        email: 'cose@tcc.edu.ph',
        department: 'College of Information Technology',
        year_level: '3rd Year',
        role: 'cose',
        avatar: 'https://ui-avatars.com/api/?name=COSE+Officer&background=065f46&color=ffffff'
      },
      'quil@tcc.edu.ph': {
        id: 'usr_quil_01',
        student_id: '2023-00812',
        full_name: 'Jhenica Marie Salvador',
        email: 'quil@tcc.edu.ph',
        department: 'College of Arts and Sciences',
        year_level: '4th Year',
        role: 'quil',
        avatar: 'https://ui-avatars.com/api/?name=The+Quill&background=b45309&color=ffffff'
      }
    },
    officers: [
      {
        id: 'usr_cose_01',
        full_name: 'Christian Dave Gonzales',
        email: 'cose@tcc.edu.ph',
        student_id: '2023-00441',
        role: 'cose',
        department: 'College of Information Technology',
        designation: 'COSE Executive Officer / Governor',
        created_at: 'Institutional Roster'
      },
      {
        id: 'usr_quil_01',
        full_name: 'Jhenica Marie Salvador',
        email: 'quil@tcc.edu.ph',
        student_id: '2023-00812',
        role: 'quil',
        department: 'College of Arts and Sciences',
        designation: 'The Quill Editor-in-Chief / Press Observer',
        created_at: 'Institutional Roster'
      }
    ],
    elections: [
      {
        id: 'elec_ssc_2026',
        title: '2026 Supreme Student Council (SSC) General Elections',
        election_type: 'CAMPUS_WIDE',
        department: 'All Academic Departments',
        status: 'ACTIVE',
        start_time: '8:00 AM Today',
        end_time: '5:00 PM Today',
        allow_abstain: true,
        has_voted: false
      },
      {
        id: 'elec_cose_2026',
        title: '2026 College of Information Technology (COSE) Departmental Council',
        election_type: 'DEPARTMENTAL',
        department: 'College of Information Technology',
        status: 'ACTIVE',
        start_time: '8:00 AM Today',
        end_time: '6:00 PM Today',
        allow_abstain: true,
        has_voted: false
      },
      {
        id: 'elec_cba_2026',
        title: '2026 College of Business Administration (CBAC) Council',
        election_type: 'DEPARTMENTAL',
        department: 'College of Business Administration',
        status: 'PAUSED',
        start_time: '9:00 AM Today',
        end_time: '4:00 PM Today',
        allow_abstain: true,
        has_voted: false
      }
    ],
    ballots: {
      'elec_ssc_2026': {
        election: {
          id: 'elec_ssc_2026',
          title: '2026 Supreme Student Council (SSC) General Elections',
          allow_abstain: true
        },
        bat_token: 'bat_token_mock_decoupled_ssc_' + Math.random().toString(36).substring(2, 10),
        positions: [
          {
            id: 'pos_pres',
            title: 'SSC President',
            max_selections: 1,
            candidates: [
              {
                id: 'cand_pres_1',
                full_name: 'Maria Cassandra Santos',
                party_name: 'Sulong TCC Alliance',
                photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                platform: 'Transparent student governance, campus Wi-Fi infrastructure upgrades, and expanded emergency student aid funds.'
              },
              {
                id: 'cand_pres_2',
                full_name: 'John Christian Reyes',
                party_name: 'Kilusang Pagbabago Party',
                photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
                platform: 'Direct departmental student representation, 24/7 digital academic resources, and open grievance committees.'
              }
            ]
          },
          {
            id: 'pos_vp',
            title: 'SSC Vice President',
            max_selections: 1,
            candidates: [
              {
                id: 'cand_vp_1',
                full_name: 'Joshua Miguel Fernandez',
                party_name: 'Sulong TCC Alliance',
                photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
                platform: 'Inter-collegiate academic symposia, designated campus wellness facilities, and digital club activity funding.'
              },
              {
                id: 'cand_vp_2',
                full_name: 'Alyssa Grace Mendoza',
                party_name: 'Kilusang Pagbabago Party',
                photo_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
                platform: 'Industry internship placement programs, student-friendly cafeteria price caps, and shuttle service enhancements.'
              }
            ]
          },
          {
            id: 'pos_senators',
            title: 'SSC Student Senators (At-Large)',
            max_selections: 3,
            candidates: [
              {
                id: 'cand_sen_1',
                full_name: 'Gabriel Angelo Cruz',
                party_name: 'Sulong TCC Alliance',
                photo_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
                platform: 'Cybersecurity workshops, paperless student submission systems, and open-source lab initiatives.'
              },
              {
                id: 'cand_sen_2',
                full_name: 'Bea Patricia Valenzuela',
                party_name: 'Sulong TCC Alliance',
                photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
                platform: 'Green campus biodiversity action, zero single-use plastics campaign, and solar charging study benches.'
              },
              {
                id: 'cand_sen_3',
                full_name: 'Mark Anthony Solis',
                party_name: 'Kilusang Pagbabago Party',
                photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
                platform: 'Varsity athletic equipment upgrades, sports scholarship stipends, and collegiate intramural livestreaming.'
              },
              {
                id: 'cand_sen_4',
                full_name: 'Katrina Denise Ocampo',
                party_name: 'Independent',
                photo_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
                platform: 'Freedom of student press, independent fiscal transparency audits, and community outreach missions.'
              }
            ]
          }
        ]
      },
      'elec_cose_2026': {
        election: {
          id: 'elec_cose_2026',
          title: '2026 College of Information Technology (COSE) Departmental Council',
          allow_abstain: true
        },
        bat_token: 'bat_token_mock_decoupled_cose_' + Math.random().toString(36).substring(2, 10),
        positions: [
          {
            id: 'pos_gov',
            title: 'BSIT Governor',
            max_selections: 1,
            candidates: [
              {
                id: 'cand_cose_1',
                full_name: 'Christian Dave Gonzales',
                party_name: 'ByteForce Alliance',
                photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
                platform: 'Open computer lab hour extensions, cloud development sandbox vouchers, and tech hackathons.'
              },
              {
                id: 'cand_cose_2',
                full_name: 'Kurt Daven Justoba',
                party_name: 'TechInnovators',
                photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
                platform: 'Industry mentor program with local software startups, peer tutoring circles, and free git certification tracks.'
              }
            ]
          }
        ]
      }
    },
    results: {
      'elec_ssc_2026': {
        election: {
          id: 'elec_ssc_2026',
          title: '2026 Supreme Student Council (SSC) General Elections'
        },
        total_ballots_cast: 2847,
        positions: [
          {
            position_id: 'pos_pres',
            position_title: 'SSC President',
            has_tie: false,
            abstain_votes: 63,
            candidates: [
              {
                id: 'cand_pres_1',
                full_name: 'Maria Cassandra Santos',
                party_name: 'Sulong TCC Alliance',
                votes: 1620,
                percentage: '58.2'
              },
              {
                id: 'cand_pres_2',
                full_name: 'John Christian Reyes',
                party_name: 'Kilusang Pagbabago Party',
                votes: 1164,
                percentage: '41.8'
              }
            ]
          },
          {
            position_id: 'pos_vp',
            position_title: 'SSC Vice President',
            has_tie: false,
            abstain_votes: 85,
            candidates: [
              {
                id: 'cand_vp_1',
                full_name: 'Joshua Miguel Fernandez',
                party_name: 'Sulong TCC Alliance',
                votes: 1540,
                percentage: '55.8'
              },
              {
                id: 'cand_vp_2',
                full_name: 'Alyssa Grace Mendoza',
                party_name: 'Kilusang Pagbabago Party',
                votes: 1222,
                percentage: '44.2'
              }
            ]
          },
          {
            position_id: 'pos_senators',
            position_title: 'SSC Student Senators (At-Large)',
            has_tie: false,
            abstain_votes: 112,
            candidates: [
              {
                id: 'cand_sen_1',
                full_name: 'Gabriel Angelo Cruz',
                party_name: 'Sulong TCC Alliance',
                votes: 1984,
                percentage: '31.2'
              },
              {
                id: 'cand_sen_2',
                full_name: 'Bea Patricia Valenzuela',
                party_name: 'Sulong TCC Alliance',
                votes: 1812,
                percentage: '28.5'
              },
              {
                id: 'cand_sen_3',
                full_name: 'Mark Anthony Solis',
                party_name: 'Kilusang Pagbabago Party',
                votes: 1420,
                percentage: '22.3'
              },
              {
                id: 'cand_sen_4',
                full_name: 'Katrina Denise Ocampo',
                party_name: 'Independent',
                votes: 1140,
                percentage: '18.0'
              }
            ]
          }
        ]
      },
      'elec_cose_2026': {
        election: {
          id: 'elec_cose_2026',
          title: '2026 College of Information Technology (COSE) Departmental Council'
        },
        total_ballots_cast: 1824,
        positions: [
          {
            position_id: 'pos_gov',
            position_title: 'BSIT Governor',
            has_tie: false,
            abstain_votes: 42,
            candidates: [
              {
                id: 'cand_cose_1',
                full_name: 'Christian Dave Gonzales',
                party_name: 'ByteForce Alliance',
                votes: 1045,
                percentage: '58.6'
              },
              {
                id: 'cand_cose_2',
                full_name: 'Kurt Daven Justoba',
                party_name: 'TechInnovators',
                votes: 737,
                percentage: '41.4'
              }
            ]
          }
        ]
      }
    },
    receipts: {
      'd8f7a635b2e9c140a87ef3914a169b20e7fca6a19348b049281a94e6bf71ac5e': {
        verified: true,
        integrity_status: 'Decoupled Blind Ballot Token (Cryptographically Validated)',
        message: 'This ballot receipt matches an uncompromised entry in the college immutable ledger. Ballot selections are cryptographically decoupled from voter identity under RA 10173.',
        election: '2026 Supreme Student Council (SSC) General Elections',
        recorded_at: new Date(Date.now() - 3600000).toISOString()
      }
    },
    telemetry: {
      total_registered_students: 3482,
      total_ballots_cast: 2847,
      active_elections: 2,
      turnout_percentage: '81.76'
    },
    audit_logs: [
      {
        created_at: new Date(Date.now() - 120000).toLocaleTimeString(),
        action: 'DECOUPLED_VOTE_CAST',
        entity_name: 'Ledger Node #01',
        ip_address: '10.20.4.118',
        metadata: JSON.stringify({ election: '2026 SSC General Elections', token_hash: 'bat_token_sha256_...ec4b', status: 'COMMITTED' })
      },
      {
        created_at: new Date(Date.now() - 480000).toLocaleTimeString(),
        action: 'LEDGER_INTEGRITY_CHECK',
        entity_name: 'Automated Auditor Daemon',
        ip_address: '127.0.0.1',
        metadata: JSON.stringify({ block_count: 2847, discrepancy: 0, verification: 'PASSED' })
      },
      {
        created_at: new Date(Date.now() - 950000).toLocaleTimeString(),
        action: 'ELEC_STATE_UPDATE',
        entity_name: 'COMELEC Chief Commissioner',
        ip_address: '192.168.10.45',
        metadata: JSON.stringify({ election_id: 'elec_ssc_2026', old_status: 'DRAFT', new_status: 'ACTIVE' })
      },
      {
        created_at: new Date(Date.now() - 1500000).toLocaleTimeString(),
        action: 'ROSTER_BATCH_IMPORT',
        entity_name: 'TCC Registrar Integration',
        ip_address: '10.20.1.12',
        metadata: JSON.stringify({ records_processed: 3482, validated: 3482, duplicates_ignored: 0 })
      },
      {
        created_at: new Date(Date.now() - 2100000).toLocaleTimeString(),
        action: 'SYSTEM_BOOTSTRAP',
        entity_name: 'Security Core Services',
        ip_address: '127.0.0.1',
        metadata: JSON.stringify({ mode: 'FRONTEND_STANDALONE', decoupled_privacy: 'ACTIVE' })
      }
    ]
  };

  // Helper: Load or Initialize Local Database
  function getDb() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (!parsed.officers || !Array.isArray(parsed.officers)) {
          parsed.officers = JSON.parse(JSON.stringify(DEFAULT_DB.officers));
          saveDb(parsed);
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse mock DB from storage, reverting to default', e);
    }
    saveDb(DEFAULT_DB);
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }

  function saveDb(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save mock DB', e);
    }
  }

  window.resetFrontendMockDb = function () {
    localStorage.removeItem(STORAGE_KEY);
    saveDb(DEFAULT_DB);
    console.log('TCC-VMS Mock DB reset to initial state.');
    location.reload();
  };

  // Generate SHA-256 style mock hash
  function generateReceiptHash() {
    const chars = '0123456789abcdef';
    let hash = '';
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
  }

  // Intercept window.fetch to serve mock responses whenever backend is disabled
  const nativeFetch = window.fetch;

  window.fetch = async function (resource, options = {}) {
    if (!window.FRONTEND_MOCK_MODE) {
      return nativeFetch(resource, options);
    }

    const url = typeof resource === 'string' ? resource : resource.url;
    const method = (options.method || 'GET').toUpperCase();

    // Check if this is an API call
    if (url.includes('/api/')) {
      // Simulate network response latency (80ms) for realistic UX transitions
      await new Promise(r => setTimeout(r, 80));

      let pathname = url;
      try {
        const base = (window.location && window.location.origin && window.location.origin !== 'null') 
          ? window.location.origin 
          : 'http://localhost:3000';
        pathname = new URL(url, base).pathname;
      } catch (e) {
        pathname = url;
      }
      let body = {};
      if (options.body) {
        try {
          body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
        } catch (e) {
          body = {};
        }
      }

      console.log(`[Frontend Mock API] ${method} ${pathname}`, body);

      const db = getDb();

      // Route: /api/v1/auth/login or /api/auth/login
      if (pathname.endsWith('/auth/login')) {
        const email = (body.email || '').toLowerCase().trim();
        let user = db.users[email];

        if (!user) {
          // If custom email typed, construct friendly mock user
          const role = email.includes('admin') ? 'admin' : (email.includes('cose') ? 'cose' : (email.includes('quil') ? 'quil' : 'voter'));
          user = {
            id: 'usr_' + Math.random().toString(36).substring(2, 8),
            student_id: '2024-' + Math.floor(10000 + Math.random() * 90000),
            full_name: email.split('@')[0].toUpperCase(),
            email: email,
            role: role,
            department: role === 'cose' ? 'College of Information Technology' : 'Student Body'
          };
        }

        const token = 'mock_jwt_' + btoa(JSON.stringify({ id: user.id, role: user.role, email: user.email }));
        return createMockResponse(200, {
          success: true,
          message: 'Authenticated successfully in frontend focus mode.',
          token: token,
          user: user
        });
      }

      // Route: /api/v1/auth/me or /api/auth/me
      if (pathname.endsWith('/auth/me')) {
        const storedToken = localStorage.getItem('tcc_vms_token');
        let user = db.users['student@tcc.edu.ph'];
        if (storedToken && storedToken.startsWith('mock_jwt_')) {
          try {
            const decoded = JSON.parse(atob(storedToken.replace('mock_jwt_', '')));
            if (db.users[decoded.email]) {
              user = db.users[decoded.email];
            }
          } catch (e) {}
        }
        return createMockResponse(200, { success: true, user: user });
      }

      // Route: /api/v1/auth/activate
      if (pathname.endsWith('/auth/activate')) {
        return createMockResponse(200, {
          success: true,
          message: 'Student account activated successfully! You may now sign in using institutional credentials.'
        });
      }

      // Route: /api/v1/admin/telemetry
      if (pathname.endsWith('/admin/telemetry')) {
        return createMockResponse(200, db.telemetry);
      }

      // Route: /api/v1/elections/active
      if (pathname.endsWith('/elections/active')) {
        const activeElections = db.elections.filter(e => e.status === 'ACTIVE');
        return createMockResponse(200, { elections: activeElections });
      }

      // Route: /api/v1/admin/elections
      if (pathname.endsWith('/admin/elections')) {
        return createMockResponse(200, { elections: db.elections });
      }

      // Route: /api/v1/elections/:id/ballot
      if (pathname.includes('/elections/') && pathname.endsWith('/ballot')) {
        const parts = pathname.split('/');
        const elecId = parts[parts.indexOf('elections') + 1];
        const ballot = db.ballots[elecId] || db.ballots['elec_ssc_2026'];
        return createMockResponse(200, ballot);
      }

      // Route: /api/v1/ballots/cast
      if (pathname.endsWith('/ballots/cast')) {
        const electionId = body.election_id || 'elec_ssc_2026';
        const receiptHash = generateReceiptHash();
        const issuedAt = new Date().toISOString();

        // Increment telemetry & results
        db.telemetry.total_ballots_cast += 1;
        const total = db.telemetry.total_registered_students;
        db.telemetry.turnout_percentage = ((db.telemetry.total_ballots_cast / total) * 100).toFixed(2);

        // Mark election as voted
        const election = db.elections.find(e => e.id === electionId);
        if (election) election.has_voted = true;

        // Save receipt to lookup table
        db.receipts[receiptHash] = {
          verified: true,
          integrity_status: 'Decoupled Blind Ballot Token (Cryptographically Validated)',
          message: 'This ballot receipt matches an uncompromised entry in the college immutable ledger. Ballot selections are cryptographically decoupled from voter identity under RA 10173.',
          election: election ? election.title : '2026 Supreme Student Council (SSC) General Elections',
          recorded_at: issuedAt
        };

        // Add to audit trail
        db.audit_logs.unshift({
          created_at: new Date().toLocaleTimeString(),
          action: 'DECOUPLED_VOTE_CAST',
          entity_name: 'Ledger Node #01',
          ip_address: '10.20.4.' + Math.floor(10 + Math.random() * 200),
          metadata: JSON.stringify({ election_id: electionId, receipt_hash: receiptHash.substring(0, 16) + '...', status: 'COMMITTED' })
        });

        saveDb(db);

        return createMockResponse(200, {
          success: true,
          message: 'Ballot atomically recorded with decoupled privacy.',
          receipt_hash: receiptHash,
          issued_at: issuedAt
        });
      }

      // Route: /api/v1/ballots/verify/:hash
      if (pathname.includes('/ballots/verify/')) {
        const parts = pathname.split('/');
        const hash = parts[parts.length - 1];

        if (db.receipts[hash]) {
          return createMockResponse(200, db.receipts[hash]);
        }

        // Allow any 64-character hex hash to simulate successful verification
        if (/^[a-fA-F0-9]{32,64}$/.test(hash)) {
          return createMockResponse(200, {
            verified: true,
            integrity_status: 'Decoupled Blind Ballot Token (Cryptographically Validated)',
            message: 'SHA-256 Receipt Hash mathematically matches the ballot block Merkle tree root.',
            election: '2026 Supreme Student Council (SSC) General Elections',
            recorded_at: new Date().toISOString()
          });
        }

        return createMockResponse(404, {
          verified: false,
          integrity_status: 'Receipt Not Found',
          message: 'No cast ballot matches this cryptographic hash in the election ledger.'
        });
      }

      // Route: /api/v1/results/:id
      if (pathname.includes('/results/')) {
        const parts = pathname.split('/');
        const elecId = parts[parts.length - 1];
        const res = db.results[elecId] || db.results['elec_ssc_2026'];
        return createMockResponse(200, res);
      }

      // Route: /api/v1/admin/elections/:id/state
      if (pathname.includes('/admin/elections/') && pathname.endsWith('/state')) {
        const parts = pathname.split('/');
        const elecId = parts[parts.length - 2];
        const newStatus = body.status;

        const el = db.elections.find(e => e.id === elecId);
        if (el) {
          el.status = newStatus;
          db.audit_logs.unshift({
            created_at: new Date().toLocaleTimeString(),
            action: 'ELEC_STATE_CHANGE',
            entity_name: 'COMELEC Panel',
            ip_address: '127.0.0.1',
            metadata: JSON.stringify({ election_id: elecId, new_status: newStatus })
          });
          saveDb(db);
          return createMockResponse(200, {
            success: true,
            message: `Election state successfully updated to ${newStatus}.`
          });
        }
        return createMockResponse(404, { success: false, message: 'Election not found' });
      }

      // Route: /api/v1/admin/voters/import
      if (pathname.endsWith('/admin/voters/import')) {
        const count = body.roster ? body.roster.length : 4;
        db.telemetry.total_registered_students += count;
        saveDb(db);
        return createMockResponse(200, {
          success: true,
          imported: count,
          duplicates: 0,
          message: `Successfully imported ${count} student records into certified voter database.`
        });
      }

      // Route: /api/v1/admin/audit-logs
      if (pathname.endsWith('/admin/audit-logs')) {
        return createMockResponse(200, { logs: db.audit_logs });
      }

      // Route: /api/v1/admin/officers (GET - List officers)
      if (pathname.endsWith('/admin/officers') && method === 'GET') {
        return createMockResponse(200, { success: true, officers: db.officers || [] });
      }

      // Route: /api/v1/admin/officers (POST - Admin registration for COSE and QUIL only)
      if (pathname.endsWith('/admin/officers') && method === 'POST') {
        const role = (body.role || '').toLowerCase();
        if (role !== 'cose' && role !== 'quil') {
          return createMockResponse(400, {
            success: false,
            message: 'Registration restricted: Admin can only register accounts for COSE Member or QUIL Member.'
          });
        }

        const email = (body.email || '').toLowerCase().trim();
        const fullName = (body.full_name || '').trim();

        if (!email || !fullName) {
          return createMockResponse(400, {
            success: false,
            message: 'Full Name and Institutional Email are required fields.'
          });
        }

        const studentId = (body.student_id || '').trim() || ('2026-' + Math.floor(1000 + Math.random() * 9000));
        const department = (body.department || '').trim() || (role === 'cose' ? 'College of Information Technology' : 'Student Press Bureau');
        const designation = (body.designation || '').trim() || (role === 'cose' ? 'COSE Executive Officer' : 'The Quill Press Observer');

        const newOfficer = {
          id: 'usr_' + role + '_' + Math.random().toString(36).substring(2, 8),
          full_name: fullName,
          email: email,
          student_id: studentId,
          role: role,
          department: department,
          designation: designation,
          created_at: new Date().toLocaleDateString()
        };

        if (!db.officers) db.officers = [];
        const existingIdx = db.officers.findIndex(o => o.email.toLowerCase() === email);
        if (existingIdx >= 0) {
          db.officers[existingIdx] = newOfficer;
        } else {
          db.officers.push(newOfficer);
        }

        // Add to users database so the credentials can immediately log in
        db.users[email] = {
          id: newOfficer.id,
          student_id: newOfficer.student_id,
          full_name: newOfficer.full_name,
          email: newOfficer.email,
          department: newOfficer.department,
          role: newOfficer.role,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newOfficer.full_name)}&background=${role === 'cose' ? '1e3a8a' : '065f46'}&color=ffffff`
        };

        // Add to tamper-evident audit ledger
        db.audit_logs.unshift({
          created_at: new Date().toLocaleTimeString(),
          action: 'OFFICER_ACCOUNT_PROVISIONED',
          entity_name: 'COMELEC Administrator',
          ip_address: '127.0.0.1',
          metadata: JSON.stringify({ email: newOfficer.email, role: role.toUpperCase(), full_name: newOfficer.full_name, designation: newOfficer.designation })
        });

        saveDb(db);

        return createMockResponse(200, {
          success: true,
          message: `Official ${role === 'cose' ? 'COSE' : 'QUIL'} account provisioned successfully for ${newOfficer.full_name}!`,
          officer: newOfficer
        });
      }

      // Route: /api/v1/admin/officers/:email (DELETE - Remove officer)
      if (pathname.includes('/admin/officers/') && method === 'DELETE') {
        const parts = pathname.split('/');
        const targetEmail = decodeURIComponent(parts[parts.length - 1]).toLowerCase();

        if (db.officers) {
          db.officers = db.officers.filter(o => o.email.toLowerCase() !== targetEmail);
        }
        if (db.users && targetEmail !== 'cose@tcc.edu.ph' && targetEmail !== 'quil@tcc.edu.ph') {
          delete db.users[targetEmail];
        }

        db.audit_logs.unshift({
          created_at: new Date().toLocaleTimeString(),
          action: 'OFFICER_ACCOUNT_REVOKED',
          entity_name: 'COMELEC Administrator',
          ip_address: '127.0.0.1',
          metadata: JSON.stringify({ email: targetEmail })
        });

        saveDb(db);
        return createMockResponse(200, { success: true, message: 'Officer account credentials revoked.' });
      }

      // Route: /api/v1/auth/validate
      if (pathname.endsWith('/auth/validate')) {
        return createMockResponse(200, { valid: true });
      }

      // Route: /api/v1/auth/logout
      if (pathname.endsWith('/auth/logout')) {
        return createMockResponse(200, { status: 'success', message: 'Logged out (mock session cleared).' });
      }

      // Route: /api/v1/auth/register
      if (pathname.endsWith('/auth/register')) {
        const email = (body.email || '').trim().toLowerCase();
        const fullName = `${body.firstName || ''} ${body.lastName || ''}`.trim() || 'New Student';
        if (email) {
          db.users[email] = {
            id: 'usr_' + Date.now(),
            student_id: body.studentId || '2026-00001',
            full_name: fullName,
            email,
            department: body.course || 'College of Information Technology',
            year_level: body.year || '1st Year',
            role: 'voter',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=800000&color=d4af37`
          };
          saveDb(db);
        }
        return createMockResponse(201, { status: 'success', message: 'Mock account created.' });
      }

      // Route: /api/v1/auth/update-profile
      if (pathname.endsWith('/auth/update-profile')) {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updated = { ...storedUser, ...body };
        localStorage.setItem('user', JSON.stringify(updated));
        return createMockResponse(200, { status: 'success', user: updated });
      }

      // Route: /api/v1/analytics/data
      if (pathname.endsWith('/analytics/data')) {
        const ssc = db.results['elec_ssc_2026'];
        const candidates = ssc ? ssc.positions.flatMap(p =>
          p.candidates.map(c => ({ name: c.full_name, position: p.position_title, votes: c.votes }))
        ) : [];
        return createMockResponse(200, {
          totalVotes: db.telemetry.total_ballots_cast,
          registeredVoters: db.telemetry.total_registered_students,
          voterTurnout: db.telemetry.turnout_percentage,
          electionStatus: 'Active',
          voteDistribution: candidates.slice(0, 4).map(c => ({ label: c.name, value: c.votes })),
          votingTrends: [
            { label: '8:00 AM', value: 320 },
            { label: '10:00 AM', value: 780 },
            { label: '12:00 PM', value: 1410 },
            { label: '2:00 PM', value: 2290 },
            { label: '4:00 PM', value: db.telemetry.total_ballots_cast }
          ],
          turnoutData: [
            { label: 'COSE', value: 86 },
            { label: 'CAS', value: 79 },
            { label: 'CBA', value: 82 },
            { label: 'COE', value: 78 }
          ],
          candidates
        });
      }

      // Route: /api/v1/election/stats & /api/v1/admin/stats
      if (pathname.endsWith('/election/stats') || pathname.endsWith('/admin/stats')) {
        return createMockResponse(200, {
          totalVoters: db.telemetry.total_registered_students,
          votesCast: db.telemetry.total_ballots_cast,
          turnoutRate: db.telemetry.turnout_percentage + '%',
          timeRemaining: '03h 45m',
          totalUsers: db.telemetry.total_registered_students,
          totalSubAdmins: (db.officers || []).length,
          totalVotes: db.telemetry.total_ballots_cast
        });
      }

      // Route: /api/v1/election/activity & /api/v1/admin/activity
      if (pathname.endsWith('/election/activity') || pathname.endsWith('/admin/activity')) {
        return createMockResponse(200, {
          activities: (db.audit_logs || []).slice(0, 10).map(l => ({
            description: `${l.action} (${l.entity_name})`,
            timestamp: new Date().toISOString()
          }))
        });
      }

      // Route: /api/v1/admin/users & /api/v1/admin/sub-admins
      if (pathname.endsWith('/admin/users')) {
        return createMockResponse(200, { users: Object.values(db.users || {}) });
      }
      if (pathname.endsWith('/admin/sub-admins')) {
        return createMockResponse(200, { subAdmins: db.officers || [] });
      }

      // Route: /api/v1/notifications
      if (pathname.includes('/notifications')) {
        if (method === 'GET') {
          return createMockResponse(200, {
            notifications: [
              {
                id: 'notif_1',
                title: '2026 SSC Elections Open',
                message: 'Polling stations are now open until 5:00 PM today.',
                read: false,
                created_at: new Date().toISOString()
              },
              {
                id: 'notif_2',
                title: 'Decoupled Receipt Verification',
                message: 'Verify your SHA-256 ballot receipt anytime in the Ledger tab.',
                read: true,
                created_at: new Date(Date.now() - 3600000).toISOString()
              }
            ]
          });
        }
        return createMockResponse(200, { status: 'success' });
      }

      // Route: /api/v1/voting/elections & /api/v1/voting/vote
      if (pathname.endsWith('/voting/elections')) {
        return createMockResponse(200, { elections: db.elections || [] });
      }
      if (pathname.endsWith('/voting/vote')) {
        return createMockResponse(200, { status: 'success', message: 'Vote recorded in local mock state.' });
      }

      // Route: /api/slider
      if (pathname.endsWith('/slider')) {
        return createMockResponse(200, { items: [] });
      }

      // Fallback for any unknown API route
      return createMockResponse(200, {
        success: true,
        message: 'Mock response for ' + pathname,
        data: []
      });
    }

    // Pass through non-API network requests (CSS, fonts, images)
    return nativeFetch(resource, options);
  };

  function createMockResponse(status, data) {
    const jsonString = JSON.stringify(data);
    return new Response(jsonString, {
      status: status,
      statusText: status === 200 ? 'OK' : 'Error',
      headers: {
        'Content-Type': 'application/json',
        'X-Mock-Backend': 'TCC-VMS Frontend Mock'
      }
    });
  }

  console.log('%c[TCC-VMS] Frontend-Only Focus Mode ACTIVE! (Backend disabled/mocked)', 'background: #800000; color: #ffd700; font-size: 13px; font-weight: bold; padding: 4px 8px; border-radius: 4px;');
})();

