// Rätsel der Levelkarte (12 Welten zu 24, Quelle: Lichess-Rätselsammlung, CC0) und berühmte Klassiker (nachgerechnet). Zeile: Stellung|Züge|Schwierigkeit|Motive|Art. Der erste Zug gehört dem Gegner.
window.SCHACH={karte:"8/7R/8/8/8/4K3/2rp4/4k3 b - -|d2d1q h7h1|434||e\n4q1k1/pp1nrpbp/3p2p1/3P4/2Pp4/1P1Q1B1P/P3NPP1/2R3K1 w - -|e2d4 e7e1 c1e1 e8e1|443|K|\nr1b1k2r/ppp2pp1/2nq4/6Np/2BP2n1/2PQ3P/P4P2/R1B2RK1 w kq -|g5f7 d6h2|461||\n1k3r2/ppp4p/8/4N3/1PPn2PK/3r1p2/1Pb2P1P/R3R3 b - -|d3d2 e5d7 b8c8 d7f8|596|G|\n4kb1r/6pp/1B2b3/4pp2/1P2p3/2r3P1/3R1PBP/5RK1 b k -|f8b4 d2d8 e8f7 d8h8|609|S|\n8/8/6p1/5n2/8/5NkP/4BbP1/6K1 w - -|g1f1 f5e3|521||e\nr2q1rk1/pp3ppp/3b2b1/3p4/4p3/P1B1P2P/1P2BPP1/R2Q1RK1 w - -|d1d5 d6h2 g1h2 d8d5|640|A|\nrr3k2/6p1/1q1bQ2p/3p4/1P6/p1P1R3/P4PPP/1R4K1 b - -|d6h2 g1h2 b6e6 e3e6|548|h|\n3r1k1r/p4ppp/1p3q2/2pb4/5B2/4Q2P/6PK/4R3 b - -|f8g8 e3e8 d8e8 e1e8|572|gO|\n4r1k1/p1n2pp1/2N4p/2P3q1/1PQ5/P3rP2/5RPP/2R3K1 w - -|c6a7 e3e1 c1e1 e8e1|651||\nr1q2rk1/pb2b1pp/1p1pN3/8/PPB1pn2/1QP1P2P/5PP1/R4RK1 b - -|f4e6 c4e6 g8h8 e6c8|606|G|\n8/p2q2p1/P2p2pk/2pNn1b1/2P1P3/6Pp/7P/5QKB b - -|d7a4 f1h3 g5h4 h3h4|634||e\n1N6/4b2p/1k4p1/p1p2p2/P1K1p3/4P1PP/5P2/8 b - -|e7f6 b8d7 b6c6 d7f6|647|G|e\n4rk2/7R/8/p7/1p1K4/8/P1P5/8 b - -|e8c8 h7h8 f8f7 h8c8|669|2S|e\n8/5pk1/3r2p1/4P1Kp/5P1P/8/5P2/8 w - -|e5d6 f7f6|675|1|e\n5b2/6pp/p2Rkp2/8/P4P2/3p2P1/3B1K1P/8 b - -|e6d6 d2b4 d6e6 b4f8|777|4S|e\n2k4r/B1p3pp/2Pr1p2/3n4/P1b5/2P5/5PPP/1RR3K1 b - -|d6c6 b1b8 c8d7 b8h8|713|S|\n6k1/1p6/p1b2b1Q/2p2P2/3Pq2p/P1P4P/1P4rK/6R1 w - -|g1g2 e4g2|728||e\nr1bq1b1r/pkp5/1p1p1p2/3P3p/5Q2/2N2N2/PPP2PPP/R3K2R w KQ -|e1c1 f8h6 f4h6 h8h6|781|F|\nr1b2r1n/3p1pk1/p6B/1p5p/2n3N1/2P5/P1B3PP/R2R3K b - -|g7g8 g4f6|774||\n6k1/pQ3rp1/6qp/P3Bn1r/5p2/5P1P/1P2R1P1/R6K w - -|b7b8 f7f8 b8f8 g8f8|713||\nN1b2k1r/pp2nppp/2n5/4p3/2p1P3/8/PPPP1bPP/R1BK2NR w - -|g1h3 c8g4|776|l|\n8/5p2/R4k2/4r1pp/8/5K1P/6P1/8 b - -|f6f5 g2g4 h5g4 h3g4|824|2|e\n8/8/8/6K1/6P1/7p/6kP/8 w - -|g5h4 g2h2 g4g5 h2g2 g5g6 h3h2|841|P1|e\n2b3k1/1p3p1p/2nbpp2/1p1p4/5q2/1P1B1N1P/P3QPP1/2RR2K1 w - -|f3h2 f4h2 g1f1 h2h1|766|K|\nk6r/npp4r/p3p3/2P2p2/P2Pp3/1Q2P1q1/1P3R1P/2RB2K1 w - -|h2g3 h7h1 g1g2 h8h2|778|K|\nr2q1r2/2p3k1/p2p1b1p/1p2p1p1/4P2P/2P2BP1/PPQ2P2/2KR3R w - -|h4g5 f6g5 c1b1 f8f3|788|A|\n4N1k1/5p1p/6pB/p4bN1/5b1P/2rn1K2/P5P1/7R b - -|f4b8 e8f6 g8h8 g5f7|957|L|\n4rrk1/2p2ppp/1pp5/3p4/8/P2P1R2/1PPQ2Pq/R1B2K2 w - -|d2d1 h2h1 f1f2 h1d1|862|S|\nrq4k1/6b1/3pN1pp/1b1Pp3/6P1/Pp2Br2/1P1Q4/1K1R3R w - -|e3h6 b5d3 d2d3 f3d3|835||\nr5nr/4k1p1/pp3p1p/1N2p3/8/3P4/PP3PPP/2KR3R w - -|b5c7 a8c8 c1b1 c8c7|849|F|e\nr1b2rk1/pp1n2pp/1qp5/5p1n/5P2/3P2PP/PPP1N1B1/R1BQ1R1K w - -|e2c3 h5g3 h1h2 g3f1|876|G|\n2kr3r/pp4pp/3Pnp1n/3R1b2/8/2N3B1/PP3PPP/2KR4 b - -|g7g5 d6d7 d8d7 d5d7|920|P|\n2R1k3/pp2p3/3pN1p1/3Pn3/8/1P6/6K1/r7 b - -|e8f7 c8f8|908|j|e\n8/8/4K3/4Pp2/5k1p/6pP/6P1/8 b - -|f4e3 e6f5 e3f2 e5e6 f2g2 e6e7|878|P1|e\n3qr2k/1Q3p1p/p1Np1Pp1/6b1/8/2P5/PP4PP/4rRK1 w - -|c6d8 g5e3 g1h1 e1f1|939|gL|e\nr1b1r3/p1q2pkp/1pp3p1/3pn3/2P1P1n1/2N2N2/PP1QBPPP/3RR1K1 w - -|c4d5 e5f3 e2f3 c7h2|952|AK|\n8/8/5N2/2p3p1/1pK3P1/5k2/8/8 w - -|f6h7 f3g4 h7f6 g4f5|997|5|e\n8/5R2/8/1P6/4r3/2K1p3/P7/3k4 w - -|c3d3 e3e2 d3e4 e2e1q|987|PU2|e\n4r3/p1R5/1pR3pk/3p1p1p/5Pn1/8/PP4PP/4q1QK w - -|c6c1 g4f2|1002|e|e\nr1bqkbnr/pp1npp1p/2pp4/6p1/2PP4/4PN2/PP3PPP/RNBQKB1R w KQkq -|f3g5 d8a5 b1c3 a5g5|1048|G|\nr2qkb1r/pp2ppp1/3p1n1p/2p1N2b/2B1P2B/2NP3P/PPP2PP1/R2QK2R b KQkq -|h5d1 c4f7|1059||\n2q1r1k1/5pp1/pR5p/2pPp3/2P3P1/PQ1PbP1b/1R5P/7K b - -|e3d4 b6b8 c8d7 b8e8 d7e8 b3b8|1057|c|\n8/pp2k3/4p3/q2pQ3/1n1P2P1/2r5/PPP4P/1K1R3R w - -|b2c3 a5a2 b1c1 a2c2|1078||e\nr2qk2r/2b1pp1p/p6p/1p6/1Q2N3/5P1P/PPB2P2/R3K2R w KQkq -|a2a4 c7a5 b4a5 d8a5|1093|F|\n4r3/P4pk1/R5b1/7p/3b4/P4p1P/5P2/6K1 w - -|a7a8q e8e1 g1h2 d4e5|1096||e\n2r2rk1/1p1n1ppp/p2b1n2/8/P2qN3/1b4P1/1B1P1PBP/RQ3RK1 b - -|d4d5 e4f6 d7f6 g2d5|1116|AK|\n8/8/2Q3kp/4P1b1/1p1P2p1/4P1q1/6N1/6K1 b - -|g6h5 c6e8|1128||e\n8/p6p/5k2/3p1r2/8/2PK1R1P/8/8 w - -|f3f5 f6f5 d3d4 f5e6|1066|V|e\nr5k1/2PR1ppp/b4b2/4N3/8/8/P4PPP/6K1 b - -|a6c8 d7d8 f6d8 c7d8q|1085|PU|e\n2rqk2r/1b2bppp/pp1pp3/7n/Pn1PP3/4BN2/1P1NQPPP/RB3RK1 b k -|a6a5 e2b5 e8f8 b5h5|1089|G|\n2r1k2r/p1q1bnpp/1p1np3/3p1pP1/3P1N1P/1P1B1PK1/P7/R1BQ3R w k -|f4e6 d6e4 g3g2 c7g3 g2f1 g3f2|1086|AD|\n2krn3/4B3/bp2Bn2/p7/8/1P2R3/P4P2/1K6 b - -|c8c7 e3c3 c7b8 e7d8|1148||\n4r1k1/p1n1q3/1p5p/n5p1/Q4P2/P3p1B1/1P2BPPP/3R2K1 w - -|f2e3 e7e3 g3f2 e3e2|1132|G|r\n1k6/p1n3p1/PpB3p1/4p3/4Pp2/5P2/r5PP/3R1K2 b - -|b8c8 c6b7 c8b8 d1d8|1150||e\n3r1rk1/2q1bpp1/QB2p1bp/8/4N3/2P3P1/Pn3PBP/4R1K1 b - -|c7c6 e4f6 e7f6 g2c6|1172|A|\nr2r2k1/ppp2ppp/2n5/8/3P4/B1P2Q2/q4PPP/R3R1K1 b - -|a2d5 e1e8 d8e8 f3d5|1172|L|\nrn3k1r/pp1bnp2/3p1q1B/3P4/2B5/2P1Q1P1/P1P4P/4RRK1 b - -|f6h6 e3e7 f8g8 e7f7|1188||\n8/4kp2/8/K3P3/P2R1P2/2p2r2/8/8 w - -|a5b4 c3c2 d4c4 f3f4 c4f4 c2c1q|1214|PLFU2|e\n3r4/5kpB/3b1nP1/1p1p4/1PnP4/2P5/5R1P/r1B1R1K1 b - -|f7f8 f2f6 g7f6 c1h6|1206|O|\n8/5p2/2N3kp/6p1/2b1P3/1nP1RPKP/6P1/5r2 b - -|h6h5 c6e5 g6f6 e5c4|1229|G|r\n5r2/pp1q1pk1/2pp2p1/4bP2/6QP/1PN4K/1PP5/5R2 b - -|d6d5 f5f6 e5f6 g4d7|1243|A|e\nr1b1kb1r/pp3ppp/2n1p3/q2p4/3P1B2/P3PN2/1P1n1PPP/R2QKB1R w KQkq -|d1d2 f8b4 a3b4 a5a1|1259|F|\n8/5k2/R3p1p1/2N1P3/2R2PP1/6K1/1r6/6r1 w - -|g3h4 b2h2 h4g5 h2h5|1271|F|e\n3r3k/4nBb1/p6p/q4p1P/8/8/1B3PP1/2Q2K1R b - -|g7b2 c1h6|1296||\nr1b1N1kr/pppp1p1p/2n4B/8/4n3/2PB4/P4PPP/bN3RK1 b - -|f7f5 d3c4 d7d5 c4d5 c8e6 d5e6|1313|K|\nr1q1kb1r/pp1np2b/2p1Nnpp/2N5/2PP2BP/8/PP3P2/R1BQK2R b KQkq -|d7c5 e6g7 f8g7 g4c8 a8c8 d4c5|1301|A|\nr1k4r/pppb1B1p/3b4/3Npp2/8/8/PPP2PPP/2KR3R w - -|d5f6 h8f8 f6d7 f8f7 d7e5 d6e5|1332|T|\nrnb1r1k1/ppp2ppp/8/3P4/2P2P1q/3BB3/PP1Q2Pn/R2N1KR1 w - -|f1e2 c8g4|1358||\nr2q1rk1/ppp2pbp/3pbnp1/2nN2N1/2B1P3/5Q2/PPP2PPP/R1B1K2R b KQ -|e6g4 d5f6 d8f6 f3g4|1361|G|\n4Q3/k1p3pp/p4p2/2p2P2/P3Q3/1PK5/2P4P/q2r4 w - -|c3c4 d1d4 e4d4 a1d4|1386|G|e\n5r1k/pppb2p1/4p3/3P4/2P3P1/P2B1q1P/1PQ2B2/5RK1 w - -|d5e6 d7c6 d3e4 c6e4 c2e4 f3e4|1385|q|\n8/3R3p/5p1k/1p2q3/5pP1/1Q2P1K1/6P1/7r w - -|e3f4 e5e1 g3f3 h1f1|1319||e\nr1bq1rk1/2p1bppp/p1N1p3/8/4n3/1Bp5/PPP2PPP/R1BQ1RK1 b - -|d8d1 c6e7 g8h8 f1d1|1326|hz|\n8/8/1K6/4kp2/4b1p1/3BP1P1/5P2/8 w - -|d3e4 e5e4 b6c7 e4f3 c7d7 f3f2|1332||e\n5r1k/1p3Q2/p2b4/3P4/P2p3q/7P/1PB3P1/R5K1 w - -|f7g6 h4f2 g1h1 f2f1 a1f1 f8f1|1339|O|e\nrn1qk2r/4pp1p/p5p1/1p1N4/8/5N2/PbP2PPP/1R1Q1RK1 b kq -|b2f6 d5f6 e7f6 f1e1 e8f8 d1d8|1359|L|\n2r3k1/p4p1p/2P1p1p1/8/8/7P/r4PP1/2RR2K1 b - -|a2b2 c6c7 g8g7 d1d8 b2b1 c1b1|1365|P2|e\n2r3k1/1Q3ppp/8/2P5/p2BPnq1/6P1/3R2KP/8 w - -|g2h1 g4f3 h1g1 f4h3|1403||e\nr3r3/pq3k2/bp1Q1p2/3pnB2/8/P3P3/5PPP/2R1R1K1 b - -|b7e7 c1c7 e7c7 d6c7|1401|F|\nr1b1r1k1/p1p2ppp/1bp5/4n3/4NB2/3B3P/PPP1RPP1/R5K1 b - -|e5d3 e4f6 g7f6 e2e8 g8g7 c2d3|1413|AK|\nr1b2rk1/pp1B3p/2p2q2/3p2p1/4p3/2P1p2P/PP3PPB/R2Q1RK1 w - -|f2e3 f6f1 d1f1 f8f1 a1f1 c8d7|1427|K|r\n1k4r1/1p3q1p/p3Np2/4pP2/2Q5/2P5/PP4rP/3RR2K w - -|c4d5 g2h2 h1h2 f7h5|1422|HO|\n3r1rk1/1b3qpp/p3p3/1p2P1R1/2p1Nn2/PP1PQ3/1P6/1K4R1 b - -|g7g6 e4f6 g8h8 e3f4|1445|I|r\nB1b1r1k1/p1p2ppp/1p6/2N5/3P1B2/5KPq/PPP4n/R2Q3R w - -|h1h2 c8g4 f3f2 h3h2 a8g2 g4d1|1470|z|\n3r3k/pp4p1/4Q2p/2p5/3q4/1K2R3/PP3NP1/R7 w - -|a1c1 d4b4 b3c2 d8d2 c2b1 b4b2|1478|kG|e\n4r1k1/1p1R4/p1p3p1/6Bp/2P5/1P6/2q1rbPP/Q4RK1 w - -|f1f2 e2e1 f2f1 e1a1|1495|G|\nr6k/pp3Qpp/2q1n3/2b1B3/8/2N2R1P/PP1r2P1/R6K b - -|a8f8 e5g7 e6g7 f7f8 c5f8 f3f8|1534|gLGO|\n6rk/7p/3pNR2/PB1Pn3/2P2K2/5P2/4r3/8 w - -|a5a6 e5d3 f4f5 e2e5|1522||e\nk3r3/2p2Q1p/P1p5/8/P2q4/2N1r2P/6P1/2R2RK1 w - -|f7c7 e3e7 g1h1 e7c7|1533|A|\n6k1/5pp1/p6p/1p1Q4/1P1P4/q5P1/2P1rP1P/5RK1 b - -|e2c2 d5a8 g8h7 a8e4 g7g6 e4c2|1551|G|e\n3r3k/ppp5/1b5P/4ppQ1/6p1/1Kp5/Pr4PN/7R w - -|b3c3 b6d4 c3c4 b7b5 c4d3 e5e4|1578|k|e\nrn1qr1k1/4bppp/p4n2/1pppN3/3P1B2/1PP4P/P2NRPP1/R3Q1K1 b - -|b8d7 e5c6 d8b6 c6e7|1588||\n1k1r4/Rpp3pp/1n2p3/3r4/7q/1P2B3/QPP2PP1/4R1K1 b - -|d5d1 a7a8 b6a8 a2a7 b8c8 a7a8 c8d7 e1d1|1589|cLIO|\n4k3/4r3/p1Qpr3/5R2/P1P1p3/1P2P3/2K2P2/q7 b - -|e7d7 c6c8 d7d8 c8e6|1599||e\n4rkbQ/4b3/1q4N1/8/3p2p1/8/5PP1/K6R b - -|f8f7 g6e5 f7e6 h1h6 e6f5 h6b6|1604|kS|\nrnb2rk1/3nqppp/3bp3/pp1pN3/2pP4/PPP1P1B1/2BN1PPP/R2QK2R b KQ -|f7f6 c2h7 g8h7 d1h5 h7g8 e5g6|1528|HKO|\n7k/6p1/1p6/6PK/2P1Q3/5P1q/2P5/8 w - -|e4h4 g7g6 h5g6 h3h4|1542|L3|e\n5r1k/pp4pp/3N2nb/2pB4/2P3r1/1PQ2P1b/PB3q1P/4R2K w - -|f3g4 f2f1 e1f1 f8f1|1557|KO|\nr7/7k/p5p1/3bBp2/4pP2/8/P2K2P1/1R6 b - -|d5a2 b1h1 h7g8 h1h8 g8f7 h8a8|1564|S|e\n3r2k1/p3r1pp/1p1b4/2nPpB2/2P5/2B3P1/P5KP/2R2R2 b - -|d8f8 f5h7 g8h7 f1f8|1576|LAK|\n8/1pkr1p1R/1np5/QP1p4/3Np3/2P1P3/P1KP1n2/RN3q2 w - -|b5c6 f1d1 c2b2 f2d3 b2a3 d1c1 a3b3 c1b2|1595||\nr4r2/1b3ppk/p5N1/1p6/3P1R2/3B4/PP4nP/4Q1K1 b - -|g2e1 f4h4 h7g8 g6e7|1600||\n1rr1k3/4pp1p/p2p2pP/1p4P1/2RKPP2/PP1P4/8/7R w - -|c4c3 e7e5 f4e5 d6e5 d4e5 c8c3|1604|2|e\nr2qk2r/1p1bb1pp/p1n1pn2/8/2B5/2N1BN2/PP3PPP/R2Q1RK1 w kq -|d1b3 c6a5 e3b6 a5b3 b6d8 b3a1|1613||\nrn1qkb1r/ppp3pp/6b1/4p1B1/3Pp1Q1/8/PPP2PPP/RN2K2R b KQkq -|d8d4 g4e6 f8e7 e6e7|1632||\nb5k1/p3n2p/1p4pP/nBpP3r/P6q/N1P2P2/1P1Q1KP1/3R1R2 w - -|f2e2 h5e5 e2d3 e5d5 d3c2 d5d2|1642|IS|\n2r1kb1r/1pp2p1p/p1B1b1p1/3NP1Bn/8/5N2/PP3PPP/3R1RK1 b k -|b7c6 d5c7 c8c7 d1d8|1640|cO|\n5k2/1N5p/p4p2/P2Pp1p1/r3P1P1/5PK1/7P/8 b - -|f8e7 d5d6 e7e8 d6d7 e8d7 b7c5 d7c6 c5a4|1656|PHG|e\n2k4r/1b6/p1q1pQ2/1p2P3/3p3p/P2B3P/2P2Rr1/3R3K w - -|f6h8 g2g8 h1h2 g8h8|1675|A|\n8/8/5p1p/3Pkp2/2K1p3/4P1P1/4Nn1P/8 b - -|f2g4 c4c5 g4e3 d5d6|1716|5|e\n6kB/1p3r1p/3p2p1/3P4/1Pq5/P6P/2r2PP1/Q3R1K1 b - -|g8f8 h8g7 f7g7 a1f6 g7f7 f6h8|1695|kO|e\n7r/pp4k1/q5b1/3p1n2/3P2Q1/4PN2/PP3KP1/6R1 b - -|a6d3 g4g6 g7g6 f3e5 g6g5 e5d3|1715|HkGO|\n8/6k1/3NR2p/2pP2p1/1p1bB3/3Pn2P/1P3r1K/8 w - -|h2g3 e3f1 g3g4 f2f4 g4h5 f1g3|1704||e\nr3r1k1/pb1nq1b1/1p3nQ1/2pp2B1/3P4/2N1PP2/PP3KP1/R5NR b - -|e7f7 h1h8 g8h8 g6f7|1735|LKF|\nr1b1k2r/1p1nnpbp/pqppp1p1/7P/3PP3/2NBBN2/PPPQ1PP1/R3K2R w KQkq -|d4d5 b6b2 a1b1 b2c3|1739||\n8/2R3pk/8/5KP1/5P2/2p5/8/2r5 b - -|c3c2 g5g6 h7h6 c7c8 c1a1 c8h8|1740|2|e\nr1b4r/pp2k1b1/3p2pp/2pP2N1/2P2n2/P1PB4/6PP/2RQ2K1 w - -|d1e1 g7e5 g5f3 f4d3|1765|V|r\nr5rk/1p5n/p4p2/5N1p/4PQ2/5P2/qPP5/2KR2R1 w - -|c2c3 g8g1 d1g1 a2a1 c1c2 a1g1|1777|S|\n7Q/4Npp1/r3p2k/3p3p/2q5/7P/5PP1/2n4K b - -|h6g5 h8g7 g5f4 g7g3 f4e4 g3e3|1794||e\n4k3/7p/3K1PPR/4N3/8/2r4P/p7/1b6 b - -|a2a1q f6f7 e8f8 e5d7 f8g7 f7f8q|1708|PkU|e\n4rq1k/6pp/5n2/2p5/8/N1PQ1P2/PP4PP/3R2K1 w - -|d3d6 e8e1 g1f2 f6e4 f2e1 e4d6|1716|F|e\nr2qk2r/ppp2ppp/2b1p3/8/2QPn3/B1P5/P3PPPP/R3KB1R w KQkq -|f2f3 d8h4 g2g3 e4g3 h2g3 h4h1 c4c5 e8c8|1732|V|\n1r3Nkr/5p2/p2p1Pp1/3Pp2p/4P2P/2q1B1Q1/6PK/8 b - -|b8b3 f8g6 c3e3 g6e7 g8f8 g3g7 f8e8 g7h8 e8d7 h8c8|1744|ADGO|e\nr1b4r/ppp2pk1/3p2p1/6QB/4P3/2q5/P1P2P1P/R5RK w - -|h5g6 h8h2 h1h2 c3h3|1752|HKO|\n8/P7/1Kp5/1p1b4/2pP4/2k5/8/8 b - -|c6c5 d4c5 d5a8 c5c6 b5b4 c6c7 b4b3 c7c8q|1771|P4U|e\nr1b1r1k1/ppqn2p1/2nbp1Qp/3p4/2pP1B2/2P1PN2/PP2BPPP/R3R1K1 b - -|d6f4 g6e8 d7f8 e3f4|1781|hzK|\nr2qk2r/1b1p1pp1/p3p3/1pb1P3/3nB3/P1N3P1/1P4PN/R1BQ1RK1 w kq -|d1g4 d4f3 g1h1 h8h2|1778|rADK|\nr2q1rk1/1ppbb1p1/p2p4/6NQ/2P2PpP/PP2B1P1/8/R3K2R b KQ -|e7g5 h4g5 d7f5 g5g6 f5g6 h5g6|1804||\n4Q3/5ppk/2p5/p4P2/P5Pq/1BP2P1p/2P1n1rP/5R1K w - -|e8f7 g2h2 h1h2 h4g3 h2h1 g3g2|1810|HO|e\nr5r1/1p3p2/p2k1N1Q/4qP2/4P3/8/PPP1n1BP/1K4R1 b - -|e2g1 f6g4 d6c7 g4e5|1825|A|\n8/6kp/8/2p2KPP/1pP5/1Pb5/8/8 b - -|h7h6 g5g6 c3a1 f5e6|1837|4V|r\n1rb1r1k1/5ppp/p1p5/2p3q1/P7/1PNP1Q2/2P2PPP/R4RK1 w - -|f3c6 c8b7 c3e4 e8e4 c6e4 b7e4|1863|R|\n3R4/4p3/3kp3/2N1p1b1/2KnP3/8/8/8 b - -|d6c7 d8d4 e5d4 c5e6 c7b6 e6g5|1868|BkG|e\n8/8/p4p1k/5QpP/3P4/q3r1P1/2p3PK/8 b - -|h6h5 f5h7 h5g4 h7h3|1873||e\n8/7p/6p1/p1k2p2/2P2P2/1p1K4/1P4PP/8 b - -|a5a4 d3c3 h7h6 h2h4 h6h5 g2g3 a4a3 b2a3|1879|1qZ|e\nr3k2r/pp2ppbp/6p1/q7/2bB4/4K3/PP3PPP/R2Q1B1R b kq -|a5g5 f2f4 g7d4 d1d4 e7e5 d4c4|1904|VG|\n3k4/2pn1ppp/r7/3p1b2/B2P1q2/1Q3P2/PP4PP/4R2K b - -|f4d4 b3b8 d7b8 e1e8|1901|O|\n8/b7/P7/2kPpK2/2P5/5P2/8/8 b - -|a7b8 f5e6 c5c4 d5d6|1940|4|e\n3B2k1/p1p2ppp/1q6/4p3/4P3/1B3P2/PPQ3PP/4bb1K w - -|c2c7 f1g2 h1g2 b6f2 g2h3 f2f3|1930|HLO|e\nr2qkb1r/pb3pp1/1p1p4/2p5/2PpPPpP/P2P2N1/1P4P1/R1BQK2R b KQkq -|h8h4 d1a4 d8d7 a4d7 e8d7 h1h4|1940||\nr1bq1r2/pp3p1k/3p3b/4p3/4PNnP/2N1P3/PPPQ4/2KR1BR1 w - -|f1e2 g4e3 d2e3 h6f4 e3f4 e5f4|1947|F|\n4r1k1/p4pp1/1p5p/5P2/7r/PPN3q1/1P1Q1RP1/3R2K1 w - -|d2d6 e8e1 d1e1 g3d6 e1e8 g8h7|1948|L|\n2Q5/5pkp/1Q3bp1/8/8/5pBP/P3nPPK/3q4 w - -|h3h4 d1g1 h2h3 g1g2 h3g4 h7h5|1975||e\n2k3r1/p4p2/2r4p/8/8/2Nn3P/P4P1P/2R2R1K w - -|c3d5 d3f2 f1f2 c6c1 f2f1 c1f1|1942|L|e\nr2qr1k1/p4ppp/2pb4/n3p2b/8/2PB1N1P/PPP2PP1/R1BQR1K1 w - -|d1e2 e5e4 d3e4 f7f5|1924|G|\n7k/2q1n1pp/2p5/pp2N3/3r1PQ1/8/PP4PP/2R3K1 w - -|c1d1 c7e5 f4e5 d4g4 d1d8 e7g8 e5e6 g4e4|1931||e\n6k1/p7/2p5/1p4pp/1P1Ppn1r/PN4K1/1B3P2/2R2R2 w - -|f1h1 h4g4 g3h2 g4g2|1940||e\nr2q1rk1/ppp1bp2/7Q/4pb2/2Bn4/P2P2N1/1P3PPP/1R3RK1 b - -|b7b5 g3h5 e7f6 h5f6 d8f6 h6f6|1964|Kq|\nr1b2r1k/2qp2p1/p3p1Qp/1p6/1b5P/2N1Bp2/PP3P2/2RR2K1 b - -|c7e5 e3d4 f8f6 g6e8|1943||\n6k1/p4p1p/1p1Qbqp1/3p3P/3P4/4P3/PPr1BP2/3K2R1 b - -|f6f2 d6d8 g8g7 h5h6 g7h6 d8f8|1986|H|e\nr4rk1/pb1q1p2/1p1bR1np/8/P2P4/1BPQ1N2/5PPP/R5K1 b - -|g6f4 e6g6 g8h7 g6d6 f4d3 d6d7|1986|AKF|\nr1b2rk1/1pp1npp1/pb5p/n3q1NQ/8/2N1B3/PPB2PPP/R4RK1 b - -|b6e3 c2h7 g8h8 g5f7 f8f7 h5e5|2008|LAG|\n8/6k1/5pp1/6P1/4K2P/8/8/8 b - -|f6g5 h4g5 g7f8 e4d5 f8e7 d5e5|2028|V1Z|e\n6rk/pb1pR2p/1p6/6Q1/3q4/5N2/PP3PPP/5RK1 w - -|g5h6 g8g2 g1h1 g2g1 f1g1 b7f3 g1g2 d4d1 e7e1 d1e1|2033|F|\n3q1k2/5r2/5n1R/p1Q1pP2/4p3/2PP4/1r3P2/R3K3 b Q -|d8e7 c5c8 e7e8 h6h8 f8g7 h8e8|2047|kS|\nb3rr1k/6pp/p7/4Np2/Pq1P4/1B2R3/2P2RPP/6K1 b - -|b4d4 e5g6 h7g6 e3h3 d4h4 h3h4|2051|O|\nrnbq3r/ppp3pp/2kb4/3N1Q2/2B1p3/8/PPPP1PPP/R1B1K2R w KQ -|f5e4 h8e8 d5e7 c6b6|2064|VF|\n5q2/p1Q5/1p2b1pk/1B2Pp2/P6P/6P1/7K/8 b - -|f8f7 c7f7 e6f7 b5d7 f7d5 e5e6|2105||e\nr1b1kr2/ppp2Npp/8/3pp3/2B5/2PP1nq1/PP2Q3/RNB2K1R w q -|c4d5 c8h3 h1h3 g3g1|2107|O|\n4r2k/pp4p1/1bp4p/3rBP1q/8/1P4P1/PQ4KP/4RR2 b - -|e8e5 e1e5 b6d4 b2e2 h5e2 e5e2|2100||\n3r2k1/pppb1ppp/2p5/8/K2N4/4rP2/PB4PP/2R1bB1R w - -|d4c2 b7b5 f1b5 c6b5|2118||\nr4k1r/1q2bppp/p7/1p2N3/5N2/4Q3/PP3PPP/3R2K1 b - -|a8d8 f4e6 f7e6 e3f4 e7f6 d1d8|2134|cFO|\n1r2k2r/p1qn1pp1/1p2p3/2p5/2P3B1/3PP3/PB3PPb/2RQRNK1 w k -|g1h1 h2e5 h1g1 e5b2|2146|A|r\n5r2/3Q3p/5pkb/8/P2Ppqn1/1N6/1B1NK1P1/2R1R3 w - -|d7e6 f4e3 e2d1 g4f2 d1c2 e3d3|2151|k|\n8/1p6/4k1p1/3p2P1/6K1/R1P5/Pr6/8 w - -|a3b3 b2b3 a2b3 e6e5 g4f3 e5f5|2141|2|e\n3b2k1/p4pp1/1pPp3p/P3p3/4P3/4BPP1/7P/6K1 b - -|d8c7 e3b6 a7b6 a5a6|2172|4O|e\n4r1k1/p1p2pp1/2p4p/2b5/B2qN1n1/3P4/PPP2PPP/R1BQ2K1 w - -|d1g4 d4f2 e4f2 e8e1|2189|KO|\n2rq1k1r/pp3pp1/4p2P/1Bb5/4QP2/8/PPP5/2K3RR b - -|c5g1 h6g7 f8g7 e4g2 g7f8 h1h8|2096|PHLG|\n7Q/1p5p/2k2p2/2pq4/1b5B/2P2n2/4NP1P/5RK1 w - -|g1g2 f3e1 g2g1 d5g2|2108|D|\n1k3rr1/1P5p/2p4q/P7/3pp3/5pP1/2P1NP2/R2Q1RK1 w - -|a5a6 h6h3 a6a7 b8b7 a7a8q f8a8 a1a7 a8a7|2118||\n1r4k1/5pp1/b4B2/3p4/K1r5/P2n1Q1P/5P2/6RR w - -|a4a5 c4a4 a5a4 d3c5 a4a5 b8b5|2113|HO|\n8/8/k7/2p5/2P3p1/3K2P1/8/8 b - -|a6b6 d3e4 b6a5 e4e5 a5a4 e5d6|2131|1|e\n2R5/1r3pbk/4p1p1/3p2Qp/8/p2B2P1/P4q1P/7K b - -|b7b2 g5h5 g7h6 d3g6 h7g7 h5e5 f2f6 c8g8 g7g8 e5f6|2140|LF|e\n8/4Q1pk/6qp/3p2n1/1N1B4/2P4P/PP3PP1/6K1 w - -|b4d5 g5f3 g1f1 g6d3 e7e2 d3b1 e2d1 b1d1|2171|F|e\n2rr2k1/5pp1/1p3q1p/p2b4/4P3/1P3Q2/P2R1KPP/3R4 b - -|d5e6 d2d8 f6d8 d1d8|2176||r\n1r1r2k1/4Q1p1/p2p1p1p/P1q1pb2/2P5/8/1P2BPPP/3RR1K1 w - -|d1d5 c5b4 e1d1 d8d7 e7d7 f5d7|2189|T|\n8/5pk1/p6p/1p5K/1Pp4P/2P2P2/P7/8 w - -|f3f4 f7f5 a2a3 g7h7 a3a4 b5a4 b4b5 a4a3 b5a6 a3a2 a6a7 a2a1q a7a8q a1d1 a8f3 d1f3|2201|P1Uq|e\n1k1r4/p1p3p1/1p2Q3/8/3P4/P4Pq1/1P3RBr/R5K1 w - -|a1c1 d8h8 g1f1 h2g2 f2g2 h8h1 f1e2 g3g2|2210|LkqO|\n3rr1k1/1b1q1p2/pp5p/4P3/3p1Q2/1N1Bn3/PP4PP/2R1R1K1 w - -|b3d4 e3g2 f4g3 g8h8 d4f5 e8g8|2225|cG|\n2k5/R7/3PK3/8/8/8/p2r4/8 b - -|d2c2 d6d7 c8b8 a7a2 c2a2 d7d8q|2235|PU2|e\n4r1k1/ppq2r1p/2pb2p1/3p2P1/3P3Q/2P1P3/PP6/2K1RB1R w - -|h1h3 e8e4 h4e4 d5e4|2250||\n5rk1/p1p4p/8/3bQ3/P7/4P1P1/1P3pKP/R1Bq1N2 w - -|e3e4 d1f1 g2f1 d5c4 f1g2 f2f1q|2272|PHUO|\n6k1/q5p1/2p3r1/3p1p1p/3PnP2/1Q2P1NR/r5PP/5RK1 w - -|h3h5 e4d2 b3d1 d2f1|2250|G|\n5r1k/bpp3p1/p2P4/P6p/1P2b2r/1BP5/R4P2/3QRK2 w - -|d6c7 h4h1 f1e2 f8f2|2278||\n4r2k/1pp2pR1/p2p1q1p/3P1b2/4r3/6RP/PPBQ2PK/8 b - -|e4e2 d2e2 e8e2 g7g8 h8h7 c2f5|2300|kKO|\nr4r2/pb1pnpk1/1pnBpR1p/7P/2P1P1Q1/1q1B4/2N3P1/1N4K1 b - -|g7f6 e4e5 c6e5 d6e5 f6e5 g4d4|2326|H|\n4Q3/6qk/3P4/p7/K1P3r1/1B6/8/8 b - -|g4g6 b3c2 g7a1 a4b3 a5a4 e8a4|2316|F|e\n8/5p2/5P2/P7/1P2k3/3pp3/4K1p1/6N1 w - -|e2e1 e4d4 e1d1 d4c3 g1f3 e3e2|2357|P5|e\n7Q/2p2k1p/4pp2/1r6/3r4/2q3P1/7P/5R1K b - -|c3d3 h8f6 f7e8 f6e6 e8d8 f1f8|2339|L|e\nr1bqr1k1/ppp2pb1/2n1p3/3nN3/3P2Q1/2NB4/PPP3PP/R4RK1 b - -|d5e3 d3h7 g8h7 g4h5 h7g8 h5f7|2364|HKO|\n4r1kr/ppp4p/q2p1RpB/3Nn3/4P3/1P1R4/P1P3PP/6K1 b - -|e5f7 f6g6 h7g6 d5f6|2334|KO|\n1r6/3R2bk/2Q3pp/p5q1/2b1B3/P7/1pP3PP/1K2R3 w - -|h2h4 g5c1 e1c1 c4a2 b1a2 b2c1n|2234|PHUOu|\n6rk/p2q1p1p/5b1B/3bpN2/2p1p1PP/P1P5/4QP2/1R4K1 b - -|d7f5 h6g7 f6g7 g4f5|2260|K|\nr2q1r2/pp1bb1pk/2n1pp2/3pN1N1/2pP1P1P/2P5/PP3PP1/R2QK2R b KQ -|f6g5 h4g5 h7g8 h1h8 g8h8 d1h5 h8g8 g5g6 f8f4 h5h7 g8f8 h7h8|2262|HAO|\n4kr2/3p1pQp/2nPp2B/2p5/8/P2P1P2/P1qK1P1P/n4B1R w - -|d2e3 c2c1 e3e2 c6d4 g7d4 c1c2 h6d2 c5d4|2271|zO|\n2r2k2/pb4b1/3pQnp1/qP4B1/3P4/5N2/PP3PP1/1K5R b - -|c8e8 h1h8 g7h8 g5h6 h8g7 e6f6 f8g8 f6g7|2281|kFO|\n4R3/1ppr2pk/p6p/4B3/1b3Q2/8/1PP1qPPP/1K6 b - -|d7d1 b1a2 e2c2 f4b4|2300||e\n4rb2/1bq3kp/p4pp1/1p2n3/2p2B2/2P2P2/PPQR2PP/1B2R1K1 w - -|d2e2 e5f3 g2f3 c7f4 e2e8 f8c5 e1e3 c5e3 e8e3 f4e3|2311|AKO|\n8/6pp/5p2/1k1p2PP/1p1PpP2/4K3/8/8 b - -|b5c4 h5h6 g7g6 g5f6 b4b3 f6f7 b3b2 f7f8q b2b1q f8c5 c4b3 c5d5|2306|PL1U|e\n7r/pRPk4/2R3Q1/4p2K/4P3/3P1r2/P4b2/8 w - -|h5g4 f3f4 g4g5 f2h4|2336||e\nr4rk1/pp3ppp/2n2B2/4p3/8/1NP4b/P1PQ1P1P/2KR1B1q b - -|a8d8 d2g5 d8d1 c1b2 h1g1 g5g1|2338|FO|\n6k1/pp2Qp1p/3R2p1/8/2P1BKPP/1Pb2P2/7q/8 w - -|f4g5 h7h6 g5h6 h2f4 g4g5 f4h4|2347|H|e\n1k1r4/6R1/2R5/8/pp3r2/8/P1P2P2/1K6 w - -|c6c7 d8d1 b1b2 a4a3 b2b3 d1b1 b3a4 b4b3 a4a3 f4a4 a3a4 b3a2 c7b7 b1b7 g7b7 b8b7|2371|PLA2O|e\n4r1k1/1pq2p1p/2p3p1/p2P4/P2B4/5PN1/1r4Pb/2RQ1R1K b - -|c7g3 d4b2 g3h4 b2f6 h4f6 h1h2|2361|Lh|\nr6k/pp1n2p1/2p1Q2p/4P3/3P1rPP/2qB4/P1P1K3/R6R w - -|e6g6 d7f8 g6d6 f4d4|2390||\n1r1r2k1/3n1pbp/2p1p1p1/q3P3/P1Q2P2/1P3N2/6PP/1R1R3K b - -|a5c5 d1d7 c5c4 d7d8 g7f8 d8b8|2415||r\n3q1rk1/5pp1/p1rb4/2B2Q2/1P6/7R/P1P2P2/2K5 b - -|g7g6 c5d4 c6c2 c1c2|2424|q|\n8/8/1ppPk1pp/2P5/p7/P3K3/1P4P1/8 w - -|e3d4 b6c5 d4c5 e6d7 c5b4 h6h5|2427|V1|e\n8/2n5/1pN5/pPkp4/P1pNn3/2P5/2K5/8 b - -|e4d6 c6d8 d6e4 d8b7|2443|5q|e\n2krr3/pp1n1ppp/3p4/3Pq3/1B5P/4R3/P2Q1PP1/1N4K1 b - -|e5a1 d2c2 c8b8 b4c3 e8e3 c3a1|2454|T|\nr4r2/2p1qknR/pp2pNB1/2n3P1/2Pp1PQ1/8/PP6/1K6 b - -|f7g6 h7h6 g6f7 g5g6 f7f6 g4g5|2463|kO|\n2Rn3r/kp3pbp/3Q2p1/1P6/5P2/4n3/1q2B1PP/6K1 b - -|d8e6 b5b6 b2b6 d6b8|2484||\n8/p1p3b1/1p1k4/3P1p1p/P1P2P2/3K3P/5B2/8 w - -|f2d4 g7d4 d3d4 h5h4 a4a5 a7a6 d4d3 d6c5|2501|4qZ|e\n2r4r/3kbRpp/4p3/3pP3/qPnNb3/2P1B3/4Q1PP/5RK1 b - -|h8f8 e2g4 f8f7 g4e6 d7d8 f1f7|2511|GO|\n3r4/5b2/n5pb/1pkN1p1p/5P1P/1KN2BP1/8/2R5 b - -|b5b4 c3b5 c5b5 f3e2 b5a5 c1a1|2492|HAO|\nr6k/1pp3p1/1pnp2pp/4p2q/4P2r/2PPN1R1/PPBQ1P2/R5K1 w - -|g1f1 h4h1 g3g1 h5h2 g1h1 h2h1 f1e2 h1a1|2375|cFS|\n6r1/4R1pk/1P1Bp3/p3Pp1p/5P2/P4RKP/5QP1/6rq w - -|b6b7 h1h3 g3h3 g1h1 h3g3 h5h4|2379|HFO|\n2r2r1k/6pp/p3pp2/1pb1N1B1/8/3Q4/qPP1B1PP/2KR1R2 w - -|e5d7 c5b4 c2c3 c8c3 d3c3 b4c3|2387|q|\nb4r1r/6pk/4p1nN/2n1P2Q/1q4P1/1PN5/P1P4P/2KR1R2 b - -|b4c3 h6f5 h7g8 f5e7 g6e7 f1f8 g8f8 d1d8|2410|HLAO|\n8/2p5/1p4pp/1P1k4/5PPK/7P/8/8 b - -|d5e4 g4g5 h6h5 h4g3 e4e3 f4f5|2423||e\nr1bqr1k1/p5pp/2pB4/2Ppp1PQ/7P/2PBn3/P7/R4RK1 b - -|e5e4 h5f7 g8h8 d6f8 e3f5 f1f5 e8f8 f7f8 d8f8 f5f8|2438|g|\n8/8/8/4k1PK/3p4/3B4/5b2/8 b - -|e5e6 d3c4 e6e5 g5g6 e5f6 h5h6 f2e3 h6h7|2450|4|e\n5b1k/1bq3pp/p3Q3/1p2p3/4P3/2rBB3/6PP/5RK1 b - -|f8e7 f1f7 b7c8 e6e7 c7e7 f7e7|2454||\nr3k3/pp1n4/7Q/3qp3/7p/2RP3P/PP4r1/3K1R2 b q -|d7c5 h6f8 e8d7 f1f7 d7c6 c3c5 d5c5 f7c7 c6c7 f8c5|2466|HLkGO|\n6Q1/4kr2/6R1/8/7P/1P2b1K1/P2p4/8 w - -|g6d6 e7d6 g8f7 d2d1q f7f6 d6d7|2480|PVhU|r\nr1b5/pp1pQpkn/n1p3p1/4P3/7P/2qB2P1/P1P1KP2/R6R b - -|a6c5 h4h5 c5e6 h5g6 c3e5 e2f1 e5a1 f1g2|2508|O|\n7r/8/1Pp1p3/P2pP3/1p1P2pp/3kP3/5KP1/7R w - -|a5a6 h8f8 f2g1 g4g3 h1h4 b4b3|2521|2|e\n5rk1/p4rBp/2q2p2/2bnp3/6Q1/6R1/PPP3PP/3R3K b - -|d5e3 g7f6 e3g4 g3g4 f7g7 g4g7 g8h8 f6e5|2526|AKO|\n3k2r1/3n1p1p/3Qn3/1p1pP3/2pP2qN/2P2Np1/1P2B1K1/6R1 w - -|d6b4 g4h3 g2h3 e6f4|2534|HO|\nr1b5/1p3kr1/p2q1n2/2pP3Q/2P1PR2/8/PP2B1PP/6K1 b - -|g7g6 e4e5 f7g7 f4f6 g6f6 e5d6|2554|GF|\nr1bq1nr1/5k2/pp1N3R/2pPp1p1/2P1P1P1/P2B1Q2/1P4K1/8 b - -|f7g7 d6e8 g7h6 f3h3 h6g6 h3h5|2556|kO|\nr6r/pp1k2p1/5bq1/4p1Bp/1p5Q/7P/P4PP1/3R2K1 b - -|d7c8 h4c4 c8b8 d1c1 g6f7 c4f7|2560|q|\nr3n2r/pN3pp1/1bR1k2p/1B1pP3/5nP1/B6P/P7/7K b - -|e6d7 e5e6 f7e6 c6c2|2578|A|\n8/8/pKp4p/P6k/1P6/8/8/8 b - -|h5g4 b6a6 h6h5 b4b5 c6c5 b5b6|2597|1|e\n5rk1/1p4b1/2bpN3/7p/3n2p1/6BK/PP3P1P/4RR2 w - -|h3h4 c6e8 g3d6 d4f5 h4g5 g7h6|2632|Gq|\n8/1k6/1p6/p5p1/P4p1p/K2rp2P/2R3P1/2R5 w - -|c2c3 d3c3 c1c3 g5g4|2615|2|e\nr2r4/pp5R/2n1p1kR/6p1/3Ppp2/8/PP2NPP1/2K5 b - -|g6f5 e2g3 f4g3 h7f7 f5g4 f2f3 e4f3 g2f3|2631|O|e\n8/1p3b2/p4P2/k7/2PK4/3B4/8/8 b - -|a5b6 d3e4 b6c7 e4d5|2643|4|e\nr2q1r1b/ppp1k2B/2npRnQP/8/2PP1p2/P1N2Pp1/1P6/2K4R b - -|e7e6 h1e1 c6e5 d4e5 e6d7 g6f5|2655||\n5rk1/p3Q3/1pq2p1R/2p2bp1/P1P5/5PbP/1P4P1/3R3K b - -|f8f7 e7d8 f7f8 h6h8 g8h8 d8f8|2515|HLkK|\n8/7K/4nkP1/7P/8/8/8/8 b - -|e6g7 h5h6 g7e6 h7g8 f6g6 h6h7 g6f5 h7h8q|2513|P5U|e\n2r2rk1/2q5/4p1PQ/3pPP2/n7/Pp4N1/1P6/K4R2 b - -|e6f5 g3h5 f5f4 f1b1|2531|Vq|\nr5k1/pppqrpp1/7p/2R5/5n2/2PP3b/PPBN1PP1/R1BQ2K1 w - -|d2f3 d7g4 f3h4 f4e2 g1h2 g4h4|2525|KF|\n4r1k1/1b3p1q/3p2p1/1P1Pb3/2r1N1P1/7P/3Q1BK1/1R2R3 w - -|e4d6 c4g4 h3g4 h7h2 g2f1 h2h3 f1e2 e5d6|2564|AO|\n8/8/2PK3R/p4r2/P7/1P2k3/5p2/8 w - -|c6c7 f2f1q c7c8q f1f4 d6d7 f5f7 d7c6 f4h6|2572|PGU|e\nr3r2b/2p1k2p/6pB/p2N1nP1/2Q5/8/PPPKNP2/7q b - -|e7d6 c4c7 d6d5 c2c4 d5e6 e2f4|2579|kO|\n5r2/2P1r2k/1N1Qpbpp/p2p4/3P4/P5Pq/2B2P2/4RbK1 b - -|f1a6 b6d5 f6d4 d6e7 h7g8 e7e6 h3e6 e1e6|2604|G|\n2r1r3/6pp/2n5/pp1pP3/b2P1NPk/P1P5/7R/5RK1 b - -|h4g4 h2g2 g4f5 f4d3 f5e6 d3c5 e6e7 g2g7 e7d8 c5b7|2610|A|\n8/p7/1p2KPbk/1Bp5/1PP5/P6p/8/8 w - -|e6e7 h3h2 b5c6 b6b5 f6f7 g6f7|2625|P4|e\nr4rk1/1bq2p2/p1p1p2p/PpP5/1P1RP1nn/Q1N2N2/4B1PP/3R2K1 w - -|h2h3 c7g3 f3h4 g3h2 g1f1 h2h1|2641|KO|\n8/1p5n/2k2pp1/1N1p2P1/1P1K1P2/4P3/8/8 w - -|g5f6 c6b5 f6f7 b5c6 b4b5 c6d6|2634|Vh5|e\nr2q1k2/ppp2p1p/2n3r1/8/2ppNQb1/5N2/PPP2PPP/3RR1K1 b - -|d8d5 f3h4 d5h5 h4g6|2658|F|\n4r1k1/p2bp2p/3pNp2/1p1P1PpQ/6N1/1P4PK/P5BP/2r2q2 b - -|f1d1 h5f7 g8f7 g4h6|2655|HKO|\n8/p4k1Q/6p1/5r2/1PbPpb2/2B5/q4PPP/5RK1 b - -|f7f6 d4d5 f4e5 d5d6|2688|AF|\nr4k2/pp6/2p2Pp1/3PP1N1/8/1P1KB3/P1P3pr/8 b - -|c6d5 e3c5 f8g8 e5e6 b7b6 f6f7|2695|P|e\n2kr4/Qpp2p2/p1p3r1/4p3/1PP1P1n1/P2P1KP1/4NP1q/3R1R2 w - -|f1h1 d8d3 d1d3 h2h1|2646|L|\n2r2n2/2rq1pk1/1p1p1p1p/p2B1Pp1/2P3PP/4R3/PP5Q/2R3K1 b - -|c8e8 h4g5 f6g5 f5f6 g7h7 e3h3|2720||\n8/8/2k3p1/pp1p1bP1/3K4/1P2P3/P3B3/8 w - -|e2d3 f5d3 d4d3 b5b4 e3e4 c6d6 e4d5 d6d5 d3e3 d5e5|2733|4VqZ|e\nQ4R2/p1p3pk/1b4pp/q3P1n1/1K1P4/1PP1P3/3B4/8 w - -|b4c4 a5a6 c4b4 c7c5 d4c5 b6a5 b4a3 a5c3|2746|LA|e\n7Q/1pp2kr1/3p2p1/1P1PppP1/1P2Pn2/5K2/2r2P2/7R w - -|e4f5 c2c3 f3g4 g6f5 g4f5 f4g6 h8d8 c3c4 d8f6 f7g8|2709|kz|r\n5Nk1/4b1p1/1Q1p4/3Pp3/8/3q1P1b/PP1N1K1p/R3R3 w - -|f8g6 h2h1n e1h1 d3d2 f2g3 d2g2|2709|PUu|\n3r2k1/5p1p/6p1/P3q3/R1Q1B3/5PP1/3r1RK1/8 w - -|a5a6 e5b2 e4c2 d2f2 g2f2 d8d2 f2e3 d2c2|2788|Hq|\nN2kr3/p2pn2p/b2K1p2/8/1p6/1Q1BqN2/P5PP/2R2R2 w - -|d3a6 e7f5 d6d5 e8e5 d5c4 e3e4 f3d4 e4d4|2784||\n3r4/2R3bk/8/P3N3/1P2Pn2/1QP2P2/1K6/4q3 w - -|e5c4 d8d1 b3c2 f4d3 b2b3 d1b1 c4b2 b1b2 c2b2 d3b2|2652|Gq|\n6kb/7p/b1p2p1P/p3p1P1/1p2P2K/2P2Q2/PP6/R1BN2q1 w - -|g5f6 g1h2 h4g5 a6e2 c1f4 e5f4 f3f2 h2h5 g5f4 h8f6|2673|L|\n4r2k/7p/p2N1rpP/1pq2p2/4p3/1P4Q1/1PP5/1K1R4 b - -|e8e6 d6e4 c5f8 e4f6|2689||e\n2k2rr1/pp2R2Q/2pq4/3p2p1/PP3n2/5N1P/5P2/4RK2 b - -|d6b4 e7c7 c8b8 e1e7 b4c4 f1g1 f4h3 h7h3|2708|cq|\n6k1/5p2/6p1/8/4K3/8/6PP/8 b - -|f7f5 e4f4 g8g7 f4g5 g7f7 h2h3 f7g7 h3h4 g7f7 h4h5 g6h5 g5f5 h5h4 f5g4 h4h3 g4h3|2721|VL1qZ|e\nr1b2rk1/1pp2pp1/p3p3/4n1PQ/1R6/q2B4/2P3PP/5RK1 b - -|e5d3 g5g6 f7g6 h5h8 g8h8 f1f8 h8h7 b4h4|2735|HLKO|\n8/6bk/p1p1q1p1/1p2NpQp/5P1P/P3nRB1/1PP1N1P1/3r2K1 w - -|g1h2 e3g4 e5g4 h5g4 f3d3 d1d3|2733||\n3k3r/pp1P2p1/6p1/P1Pp4/5q2/3B3r/2Q2PP1/R4RK1 w - -|g2h3 f4g5 g1h2 g5g4 f2f3 h8h3|2744|F|e\nrn3r2/pb2q1p1/1p2p1k1/2pn1pN1/3P3P/2N1P1Q1/PP3PP1/R3K2R b KQ -|d5c3 h4h5 g6h6 g5e4 e7f7 g3f4 h6h7 e4g5 h7g8 g5f7|2786|G|\n5rk1/1pQ2p1p/6p1/pN1Br2q/2P3b1/3P4/PP3P2/1R3RK1 w - -|b5d6 g4f3 d5f3 e5g5 f3g2 h5f3 c7b7 g5g2 g1h1 f3h3|2780|KFO|\nr5k1/1b1p1p1p/1q1p1Qp1/2pP2N1/2n5/1P6/P4PPP/4R1K1 b - -|a8f8 g5f7 f8f7 e1e8 f7f8 f6f8|2744|KO|\n2R5/p3r2p/1p1k2p1/1P6/P3P3/4K3/6P1/8 b - -|e7c7 c8c7 d6c7 e3f4 c7d6 f4g5|2828|2|e\nr4q2/p1p1knp1/2Pp4/3Np3/1P1b2b1/1Q1P4/P5Pr/R1B1KR2 b Q -|e7d8 c1g5 d8c8 f1f7 f8f7 d5e7 c8b8 b3f7|2834|AO|\n8/8/4k1pp/8/5PK1/8/5P2/8 w - -|g4f3 h6h5 f3e4 e6f6|2853|V1qZ|e\n2r5/1q2k1b1/p2p4/6Q1/5P2/P3B3/1rP2P2/2K4R b - -|e7e6 g5g6 e6d5 h1d1 d5c6 g6g2 c6c7 g2g7|2868|I|\n3r4/1p4pk/4p3/p2r4/1n6/1N3P2/PP2QKPP/8 w - -|e2e6 b4d3 f2g3 d5g5 g3h4 g5g2|2857|LS|e\n3r2k1/p5p1/1pb5/2q5/2P1B2p/1P6/P1Q2rPP/2R1R2K w - -|c2c3 c6e4 e1e4 c5f5 c3e1 h4h3|2876||\nr1b2k1Q/4R3/p2p1N2/2p2P2/5Pp1/1PP5/6PK/q7 b - -|f8e7 h8e8 e7f6 e8f8|2721|O|e\n8/6pp/8/4P3/2k1KP2/p2n4/6PP/2N5 w - -|c1a2 d3c5 e4e3 c4b3 a2c1 b3c2|2881|5|e\n8/ppR3p1/4R3/1k1p4/8/1P3P2/PKP2n2/3q4 b - -|d1f3 c2c4 d5c4 a2a4 b5b4 c7c4 b4a5 c4c5 b7b5 c5b5|2857||e\nr5k1/5ppp/1q1Pp3/8/1r1P4/1p1Q2B1/1K1R1PPP/3B3R w - -|d1e2 b6a5 d2d1 b4a4 d1a1 a4a1 h1a1 a5a1|2950|q|\n2k4r/5p2/2p1p3/1p1nPp2/p2P1qP1/2P5/PP1QBB1r/R4RK1 w - -|d2f4 d5f4 e2f3 h2g2 f3g2 f4e2|2707|kK|\n2r3k1/pp2Bpbp/1q4p1/3Q4/4P2P/5P2/PPr3P1/3R1R1K b - -|b6b2 d5d8 g7f8 e7f8 c8d8 d1d8 b2b6 f8e7|2975|AK|\nrr4k1/5ppp/2p5/3pN3/p3P3/5Q2/KPq3PP/3R3R w - -|f3c3 a4a3 c3c2 a3b2 c2a4 b2b1q d1b1 a8a4|2778|PAFUO|".split("\n"),
saat:{"4":[5015,5022,5025,5030,5033,5035,5044,5063,5070,5073,5075,5084,5100,5101,5105,5108,5117,5118,5119,5142,5178,5202,5203,5216,5235,5251,5256,5261,5263,5270,5280,5287,5313,5315,5321,5324,5340,5348,5352,5363,5365,5386,5397,5398,5403,5417,5425,5431,5432,5448,5458,5465,5479,5488,5495,5496,5511,5517,5526,5527,5529,5535,5558,5561,5569,5570,5583,5608,5637,5668,5673,5676,5686,5697,5703,5706,5747,5749,5759,5762,5784,5791,5792,5800,5824,5834,5848,5858,5862,5863,5870,5889,5893,5898,5904,5909,5913,5916,5919,5925,5934,5938,5944,5950,5955,5975,5984,5992,5996,6006,6009,6011,6019,6023,6030,6034,6039,6044,6050,6056],"5":[5009,5019,5021,5030,5036,5041,5050,5065,5066,5067,5069,5070,5076,5080,5088,5100,5102,5103,5112,5115,5126,5129,5133,5134,5135,5142,5146,5162,5168,5169,5173,5176,5177,5182,5187,5193,5195,5200,5201,5206,5208,5212,5217,5224,5225,5226,5235,5237,5238,5239,5242,5248,5262,5264,5267,5278,5282,5283,5292,5296,5297,5307,5309,5310,5316,5318,5320,5324,5325,5326,5332,5333,5334,5342,5345,5349,5350,5351,5354,5356,5363,5364,5368,5380,5410,5420,5427,5430,5435,5437,5440,5453,5455,5458,5461,5463,5464,5465,5471,5472,5473,5480,5499,5500,5513,5516,5524,5526,5528,5538,5540,5550,5552,5557,5566,5569,5571,5572,5574,5582],"6":[5006,5037,5053,5055,5091,5169,5173,5211,5244,5323,5393,5426,5435,5485,5486,5490,5500,5032,5276,5288,5521,5048,5052,5243,5292,5446,5469,5202,5366,5110,5249,5407,5414,5448,5515,5014,5185,5194,5220,5335,5438,5499,5058,5392,5466,5069,5285,5312,5337,5263,5299,5504,5147,5208,5429,5020,5334,5445,5479,5524,5056,5195,5238,5295,5416,5423,5452,5084,5196,5203,5454,5473,5489,5182,5296,5372,5152,5331,5343,5036,5103,5266,5089,5092,5153,5259,5294,5302,5397,5501,5126,5258,5271,5417,5447,5167,5205,5217,5487,5514,5111,5207,5511,5275,5005,5077,5155,5228,5482,5517,5060,5214,5405,5164,5236,5242,5310,5440,5503,5510]},
klassiker:[
{
"n": "Das Seekadettenmatt",
"t": "Der älteste Trick der Eröffnung: Weiß lässt seine Dame einfach stehen.",
"f": "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq -",
"z": "f3e5 g4d1 c4f7 e8e7 c3d5",
"alt": {},
"matt": true,
"s": 1
},
{
"n": "Bodens Matt",
"t": "London 1853: Zwei Läufer kreuzen ihre Bahnen. Du spielst Schwarz.",
"f": "2k1rb1r/ppp3pp/2n2q2/3B1b2/5P2/2P1BQ2/PP1N1P1P/2KR3R b - -",
"z": "f6c3 b2c3 f8a3",
"alt": {},
"matt": true,
"s": 2
},
{
"n": "Die Opernpartie",
"t": "Paris 1858: Paul Morphy spielt in der Loge der Oper und opfert die Dame.",
"f": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k -",
"z": "b3b8 d7b8 d1d8",
"alt": {},
"matt": true,
"s": 2
},
{
"n": "Das erstickte Matt",
"t": "Seit über 500 Jahren bekannt: Der König wird von den eigenen Figuren eingesperrt.",
"f": "r4rk1/5Npp/1q6/8/2Q5/8/5PPP/6K1 w - -",
"z": "f7h6 g8h8 c4g8 f8g8 h6f7",
"alt": {},
"matt": true,
"s": 2
},
{
"n": "Rétis Damenopfer",
"t": "Wien 1910: Richard Réti braucht gegen Tartakower nur elf Züge.",
"f": "rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq -",
"z": "d3d8 e8d8 d2g5 d8c7 g5d8",
"alt": {},
"matt": true,
"s": 2
},
{
"n": "Der Geburtstagszug",
"t": "New York 2016: Mit diesem Zug bleibt Magnus Carlsen an seinem Geburtstag Weltmeister.",
"f": "2R5/4bppk/1p1p4/5R1P/4PQ2/5P2/r4q1P/7K w - -",
"z": "f4h6 g7h6 f5f7",
"alt": {},
"matt": true,
"s": 3
},
{
"n": "Die Unsterbliche",
"t": "London 1851: Adolf Anderssen hat schon beide Türme gegeben. Jetzt folgt die Dame.",
"f": "r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 w kq -",
"z": "f5g7 e8d8 f3f6 g8f6 d6e7",
"alt": {},
"matt": true,
"s": 3
},
{
"n": "Die Immergrüne",
"t": "Berlin 1852: Anderssen gegen Dufresne. Schwarz droht selbst matt, Weiß ist schneller.",
"f": "1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - -",
"z": "a4d7 e8d7 d3f5 d7e8 f5d7 e8f8 a3e7",
"alt": {},
"matt": true,
"s": 3
},
{
"n": "Rétis Wunder",
"t": "Richard Réti, 1921: Der König jagt zwei Zielen zugleich nach und rettet das Remis.",
"f": "7K/8/k1P5/7p/8/8/8/8 w - -",
"z": "h8g7 h5h4 g7f6 a6b6 f6e5 h4h3 e5d6 h3h2 c6c7",
"alt": {},
"matt": false,
"s": 3
},
{
"n": "Saavedras Zug",
"t": "Glasgow 1895: Alle hielten es für Remis, bis ein Mönch den Gewinn fand.",
"f": "8/8/1KP5/3r4/8/8/8/k7 w - -",
"z": "c6c7 d5d6 b6b5 d6d5 b5b4 d5d4 b4b3 d4d3 b3c2 d3d4 c7c8r d4a4 c2b3",
"alt": {
"2": "b5b6",
"3": "b4c3"
},
"matt": false,
"s": 4
},
{
"n": "Excelsior",
"t": "Sam Loyd, 1861: Er wettete, dass niemand den Bauern errät, der am Ende matt setzt.",
"f": "n1rb4/1p3p1p/1p6/1R5K/8/p3p1PN/1PP1R3/N6k w - -",
"z": "b2b4 c8c5 b4c5 a3a2 c5c6 d8c7 c6b7 h7h6 b7a8q",
"alt": {},
"matt": true,
"s": 4
},
{
"n": "Plasketts Rätsel",
"t": "1987 saßen Großmeister ratlos davor. Nur Michail Tal fand die Lösung, bei einem Spaziergang.",
"f": "8/3P3k/n2K3p/2p3n1/1b4N1/2p1p1P1/8/3B4 w - -",
"z": "g4f6 h7g7 f6h5 g7g6 d1c2 g6h5 d7d8q g5f7 d6e6 f7d8 e6f5 e3e2 c2e4 e2e1n e4d5 c3c2 d5c4 c2c1n c4b5 a6c7 b5a4",
"alt": {},
"matt": false,
"s": 5
},
{
"n": "Der Goldregen",
"t": "Breslau 1912: Nach Marshalls Zug sollen Zuschauer Goldmünzen aufs Brett geworfen haben. Du spielst Schwarz.",
"f": "5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - -",
"z": "c3g3",
"alt": {
"0": "c3a3 c3b4 c3b2"
},
"matt": false,
"s": 3
},
{
"n": "Der unantastbare Turm",
"t": "Hastings 1895: Steinitz stellt seinen Turm mitten unter die Feinde. Keiner kann ihn schlagen.",
"f": "r1r1k3/pp1qn2p/5pp1/3p2N1/6Q1/8/PP3PPP/2R1R1K1 w - -",
"z": "e1e7 e8f8 e7f7 f8g8 f7g7 g8h8 g7h7",
"alt": {},
"matt": false,
"s": 3
},
{
"n": "Das doppelte Läuferopfer",
"t": "Amsterdam 1889: Emanuel Lasker opfert gegen Bauer beide Läufer.",
"f": "r4rk1/1b2bppp/ppq1p3/2ppB2n/5P2/1P1BP3/P1PPQ1PP/R4RK1 w - -",
"z": "d3h7 g8h7 e2h5 h7g8 e5g7 g8g7 h5g4",
"alt": {},
"matt": false,
"s": 3
},
{
"n": "Die Partie des Jahrhunderts",
"t": "New York 1956: Bobby Fischer ist 13 und lässt seine Dame stehen. Du spielst Schwarz.",
"f": "r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - -",
"z": "g4e6 c5b6 e6c4 f1g1 c3e2",
"alt": {},
"matt": false,
"s": 4
},
{
"n": "Adams’ Damenspiel",
"t": "New Orleans 1920: Die weiße Dame bietet sich immer wieder an, nehmen darf sie keiner.",
"f": "2r1r1k1/1p1q1ppp/3p1b2/p2P4/3Q4/5N2/PP2RPPP/4R1K1 w - -",
"z": "d4g4 d7b5 g4c4 b5d7 c4c7 d7b5 a2a4 b5a4 e2e4",
"alt": {
"2": "c4g4"
},
"matt": false,
"s": 4
},
{
"n": "Die Königsjagd",
"t": "London 1912: Edward Lasker treibt den König quer über das ganze Brett.",
"f": "rn3rk1/pbppq1pp/1p2pb2/4N2Q/3PN3/3B4/PPP2PPP/R3K2R w KQ -",
"z": "h5h7 g8h7 e4f6 h7h6 e5g4 h6g5 h2h4 g5f4 g2g3 f4f3 e1g1 g7g5 g4h2",
"alt": {
"3": "f2f4"
},
"matt": true,
"s": 4
}
]};
