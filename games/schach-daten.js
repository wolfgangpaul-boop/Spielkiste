// Rätsel der Levelkarte (12 Welten zu 24, Quelle: Lichess-Rätselsammlung, CC0) und berühmte Klassiker (nachgerechnet). Zeile: Stellung|Züge|Schwierigkeit|Motive|Art. Der erste Zug gehört dem Gegner.
window.SCHACH={karte:"1nk5/bp2r3/2p1q1p1/Q4p1p/P1N1pP1P/2P3B1/5PK1/3R4 b - -|e6c4 a5d8|413||\n4k2r/1p2pp1p/1Bb3p1/4b3/4p3/8/PPP2PPP/3R2K1 b k -|e5b2 d1d8|419||e\n3qk2r/1p1nbppp/2p1p3/r2pPb2/P2P1Q2/2P4N/4B2P/RN3RK1 b k -|f5h3 f4f7|482||\nr2qk2r/pp1nbppp/1n6/2p1P3/2PP4/2NB1QPP/PP6/R1B2RK1 b kq -|c5d4 f3f7|533||\nr5kr/pb1pBpp1/p1q4p/8/5P2/1PN5/P1PQ2PP/R3R1K1 w - -|d2d4 c6g2|443|K|\nr1b2rk1/pppp1ppp/3b4/3Nq3/1PB1P1Q1/2P5/P4PPP/R4RK1 w - -|a1c1 e5h2|471|K|\n6k1/6pp/8/8/3q3P/1P2pb2/4N2R/3rQ1K1 w - -|e2d4 d1e1|492|h|e\nr3kb1r/pp1nppp1/2pq1n2/8/3P2p1/2N2N2/PPP1BPP1/R1BQ1RK1 w kq -|f3h2 d6h2|551|K|\nr6r/1pp3k1/p1b3p1/5P2/P2P4/4P3/1P3p1Q/R3R1K1 w - -|h2f2 h8h1|565||e\nr1bq1rk1/pp3pp1/2nppb1p/8/2PN4/2NQP3/PPB2PPP/R3K2R b KQ -|c6d4 d3h7|571||\n3r4/8/1P6/4P3/3B1p2/2P2k1p/7K/8 w - -|h2h3 d8h8|589||e\nr4rk1/pp1qbppp/2ppbn2/8/2PQN3/1P4P1/PB2PPBP/R4RK1 b - -|f6e4 d4g7|593|K|\n3r2k1/ppp2p1p/4p1p1/8/2P5/BP2RpP1/P4P1P/R2r2K1 w - -|a1d1 d8d1 e3e1 d1e1|400|K|e\nr1b2r1k/1p2N1pQ/p4p2/4pP2/q7/5R2/P5PP/3R3K b - -|h8h7 f3h3 a4h4 h3h4|607|a|\nr2q1rk1/ppp2ppp/1n6/3nP1P1/4Q3/2N5/PP4P1/R1B1K2R b KQ -|d5c3 e4h7|622|K|\n2kr1bnr/pp1n1p2/2N1p2p/6p1/2B2B2/3P1P2/PPP2P1P/R3R1K1 b - -|b7c6 c4a6|629|b|\nr1b1k2r/pppp1ppp/2n2q2/2b1N3/4n3/6PP/PPPP1PB1/RNBQK2R w KQkq -|g2e4 f6f2|653||\nr3r1k1/pp4p1/6Np/8/2P5/1P3R2/1P1p2PP/3R3K w - -|f3d3 e8e1 d1e1 d2e1q|662|PgU|e\n1r2k2r/1pNbPpp1/4n2p/pB6/5p2/8/PPP2PPP/3RR1K1 b k -|e6c7 b5d7|683||\nrn2Qk2/ppp2ppp/3p1n2/1B6/3P2b1/5N2/q1P2PPP/1R2R1K1 b - -|f6e8 e1e8|684||\n1k1r4/1p3p2/1R2p3/6q1/8/2P2Q2/P4PPP/3r2K1 w - -|f3d1 d8d1|714|h|e\nrnb2bkr/ppp3pp/8/5P2/3p1PPq/6N1/PPPP3P/R1B1KB1R b KQ -|h4g4 f1c4 c8e6 c4e6|718|lK|\nr3kb1r/pp3ppp/1q2p3/3pP3/3Qb2B/1PN5/P3BPPP/R4RK1 b kq -|b6d4 e2b5|721|b|\n2kr3r/1ppqn2p/2b1p1p1/1P1pPp2/3P3Q/2P5/3N1PPP/RN3RK1 b - -|c6b5 a1a8|726|g|\n1R6/5pk1/4p1pp/2b5/Q1Nq4/8/5PPP/5BK1 w - -|a4e8 d4f2 g1h1 f2f1|723|L|e\nr1b2r1k/pp2NppQ/3n4/8/3p1R2/7P/P3q1P1/2R3K1 b - -|h8h7 f4h4 e2h5 h4h5|742|a|\n2k1r3/pp3p1p/6p1/4p3/1b1r2R1/3P1P2/PP2KP1P/3R1B2 w - -|g4d4 e5d4|765|A|e\n2r2k2/2q1pP2/3pn2p/4P3/1p3PP1/1P2R3/PPrQ4/1KNR4 w - -|d2d3 c2c1 d1c1 c7c1|773||\nr1b2rk1/pp2Qp1p/2p2npB/5B2/3P4/4P3/P2NKPPP/7q b - -|h1h2 e7f8|783|K|\n6k1/R7/pr1r3p/6p1/4p3/1PR2pK1/P4P1P/8 b - -|h6h5 c3c8 d6d8 c8d8|790|2|e\nN4rk1/1b1nb1pp/p4nq1/1p6/8/2N1Q3/PPP2PPP/R1B2RK1 w - -|a8b6 g6g2|814|K|\nrnb1kb1r/pp2pppp/1q1P4/8/4n3/5N2/PPPB1PPP/RN1QKB1R w KQkq -|d6e7 b6f2|814||\nrnB1k2N/ppp1q2p/6p1/2bQ4/8/8/PPP2nPP/RNB2R1K w q -|f1f2 e7e1 f2f1 e1f1|820|G|\nr1b1k2r/1pqp1ppp/p3pn2/2b5/P2QP3/2N3P1/1PP2PBP/R1B2RK1 w kq -|d4c4 c5f2 f1f2 c7c4|828|A|\n3r4/ppp1n2p/2n1bk2/4p3/4PbPP/P4P2/1PP1N3/1K1R1BNR w - -|e2f4 d8d1|830|h|\nr2q1r1k/pp3Bpp/2pp4/2b1n1N1/4P1b1/1Q6/PP3PPP/R1B2RK1 b - -|e5f7 g5f7 f8f7 b3f7|836|G|\nr4k1R/pp1b2q1/n1p1B1Q1/4P3/P2P4/2N5/1P3KP1/8 b - -|g7h8 g6f7|841||\n3r4/4kpp1/N7/1pB1prbp/8/2P5/PP2K3/3R4 b - -|e7e8 a6c7|877||e\n3q1rk1/1p3pp1/3p1n1p/p1p1pN2/P1P1PnPP/2P2P2/1rQB4/R3K2R w KQ -|c2b2 f4d3 e1f1 d3b2|889|G|\n6k1/2p1q2p/3p2pB/1p1Q1n2/5P2/1P5P/2P5/1K6 b - -|e7f7 d5a8 f7e8 a8e8|893||e\n1k1r3r/1p3p2/bP2p1p1/2QpP3/P1P5/5Pq1/6N1/R3R1K1 b - -|h8h2 c5c7 b8a8 c7d8|899|G|\nr1bqk2r/ppppb1Qp/2n3p1/6B1/2BpP3/8/PPP2PPP/RN2K2R b KQkq -|e7f8 g7f7|914||\nrn1qkb1r/pnp2ppp/4p3/4N3/3P2PP/5Q2/PPP2P2/R1B1K2R b KQkq -|c7c6 f3f7|917||\n1r4k1/1p1R2p1/p2p3p/3P4/1P6/2P2Q2/1q4PK/8 b - -|b2c1 f3f7 g8h8 f7g7|954||e\n4rrk1/pp3ppp/2p5/3n2q1/2Bp2b1/3P2Q1/PPP2PPP/RN2R2K w - -|e1e8 g5c1 e8e1 c1e1|956|g|\n4r1k1/p3qr1p/bp4R1/2pp1p1Q/5P1b/2B2B2/PPP1N2P/R4K2 b - -|h7g6 h5h8|960||\n7r/Q1pkbppp/p2p1n2/4P1B1/8/2q5/P1r2PPP/2R1R1K1 w - -|c1c2 c3e1|964|hK|\nr2q1rk1/ppp1n1pB/2n5/2bpP3/5Bb1/2P2N2/PP1N2PP/R2QK2R b KQ -|g8h7 f3g5 h7g8 d1g4|978|A|\n1r1q1r2/3b2k1/4p2R/3pPpN1/2pP1P2/1pP5/1P6/R1B1Q2K b - -|g7h6 e1h4 h6g7 h4h7|907||\nrn2r1k1/ppp2ppp/3b4/3p4/3P2P1/1BP1BQ1q/PP3R2/R5K1 b - -|e8e3 f3f7 g8h8 f7f8 d6f8 f2f8|907|gO|\n6rk/1R3R2/4r2K/5p2/4P3/6Pb/5P1P/8 w - -|h6h5 h3g4 h5h4 e6h6|920||e\n6B1/8/p3p2p/1p4p1/1Pbk1pP1/P4P1P/2PK4/8 b - -|e6e5 c2c3|946|4|e\n8/8/7Q/4p2P/4p3/4PkN1/3q3K/8 w - -|h2h3 d2g2 h3h4 g2g3|949||e\n8/7p/2R3p1/3Bp1k1/4P3/5P1K/Pr2n1PP/8 w - -|g2g3 e2g1|961||e\n6k1/3n1rb1/6QP/5p2/q3pP2/1R2P3/K7/B5R1 w - -|b3a3 a4c2 a1b2 c2b2|969||\nr1bqkb1r/5ppp/p3p3/3pPn2/2pP1P2/5N2/PP3BPP/RN1Q1RK1 b kq -|f8b4 d1a4 c8d7 a4b4|970|G|\n6k1/5pp1/pp5p/2p1p3/4P2P/3RNQP1/5P1K/q1b2r2 b - -|c1e3 d3d8 g8h7 f3f5 g7g6 f5f7|984||e\n8/8/4p1p1/2Q5/5p2/7P/4qkP1/7K b - -|f2f1 c5g1|1030|3|e\n3r2k1/6p1/1pn1pb1p/4p3/p3P3/2N2P2/PPP3PP/2K2B1R w - -|c3a4 f6g5 f3f4 g5f4 c1b1 d8d1|1031|g|e\n6k1/1b4bp/3p2p1/6Pn/2PBP3/1p3P2/r1P4P/1NKRR3 w - -|d4g7 a2c2|1062||\nr4rk1/p4ppp/bbN5/8/1P6/N2n2P1/PB1K1PP1/R6R b - -|d3b2 c6e7 g8h8 h1h7 h8h7 a1h1|1070|aHKO|\nr1b1R3/1pp2k1p/1p1p2p1/3P1rP1/8/P1P3P1/1P6/R4B1K w - -|a1e1 f5f1 e1f1 f7e8|1074|L|e\nr3r1k1/p7/2pq2pQ/2p2p2/N1Pp4/3P1Pb1/PP3P2/R3R1K1 w - -|f2g3 d6g3 g1h1 e8e1 a1e1 g3e1|1079|kK|\nr5k1/p2n1rp1/5p2/2pP1Q2/4p3/7R/P4PK1/3q4 b - -|g8f8 h3h8 f8e7 f5e6|1102||e\n8/4Q3/6q1/1p2n2k/4P3/3pB1P1/rbP2P2/1R4K1 b - -|d3c2 e7h4|1130||\n1r5k/pbp2rbp/1p3qp1/4n3/3p4/1P1P1NP1/PB3PBP/1R1QR1K1 w - -|f3e5 f6f2 g1h1 f2g2|1141|K|\n1r2r3/p6p/3p3k/qppP4/2P2Q2/P3PP1P/4KP2/R7 b - -|h6g7 a1g1 g7h8 f4f6|1149||e\n4r2k/p5p1/2p1qnQp/8/3P3P/8/1P4P1/5R1K b - -|f6d5 f1f8 e8f8 g6e6|1164|L|e\nr4rk1/pp4bp/4p1p1/3p4/1Q4Bq/Pn2B2P/1P3PP1/R4RK1 b - -|b3a1 g4e6 g8h8 b4h4|1165|AK|\nr1r3k1/1R4pp/4bp2/p3p3/q2pP3/3P4/2P3PP/1RBQ2K1 b - -|c8c2 b7b8 a8b8 b1b8 e6c8 b8c8 c2c8 d1a4 c8c1 g1f2|1168||\nrn6/pb4kp/1b2rpp1/1pp2qN1/7Q/2B3P1/PP3PBP/R5K1 b - -|b7g2 h4h7 g7f8 h7f7|1171|F|\n6R1/1p1k1p1p/p7/P2r1P2/3B4/2Nq4/1P4PP/1R5K w - -|d4f6 d3b1 c3b1 d5d1|1175|gcO|e\nr2r4/1bqnbkpp/p1p1Q3/4p3/NP2P3/3BB3/P1P3PP/1R4K1 b - -|f7e6 d3c4 e6f6 b1f1 f6g6 c4f7|1134||\n5kbQ/ppp3p1/7p/4p2P/4n1P1/PP2N3/5K2/8 w - -|f2f3 e4g5 f3e2 g5f7 h8g8 f8g8|1169|T|e\nr6r/4kp2/p2p2qp/3Qp1p1/3b4/3p2B1/PP3PPP/2R2RK1 b - -|a8c8 d5b7 e7f6 c1c8 h8c8 b7c8|1179||\n3rr1k1/pp3p1p/n1p2p2/8/3PP3/3K1N2/P4PPP/1R5R w - -|b1b7 a6c5 d3d2 c5b7|1187|F|e\n3r4/BPq3pp/Q1R1pk2/4p3/5n2/P7/5PPP/6K1 w - -|c6c7 d8d1 a6f1 f4e2 g1h1 d1f1|1189|gF|e\n5rk1/2RR2pp/8/6Pn/1p6/2p2K1P/P4P2/8 w - -|f3g4 f8f4 g4h5 g7g6 h5h6 f4h4|1192|O|e\nrn2r3/ppp3pk/1b3q2/3p2B1/3P4/2PQ1b2/P1P2PPP/R4RK1 b - -|f3e4 d3h3 f6h6 g5h6|1192||\n2r5/2Pk4/6pp/8/3K4/7P/6P1/2R5 b - -|c8c7 c1c7 d7c7 d4e5|1193|V2|e\n6k1/pb2r1b1/1p6/2p5/B1Pp2p1/P2P1q2/1P1Q1P2/4RKB1 w - -|e1e7 f3g2 f1e1 g2g1 e1e2 b7f3|1202|L|\n5r2/pbr1b1k1/1p1pBp1N/2p3p1/4P1P1/2B2P2/PPP5/2K4R b - -|b7c8 h6f5 g7g6 h1h6|1208|j|\nQ2r2nr/2pk1ppp/p2b1q2/1p6/8/5N2/PP3PPP/RN3RK1 w - -|a8a6 d6h2 f3h2 f6a6|1222|A|\n3k4/ppr2p1p/2qp1Q2/8/5P2/7P/PP3P2/K3R3 b - -|d8c8 f6h8 c8d7 h8e8|1228||e\nrnbq1rk1/pp2bpp1/2p5/6P1/3PB3/4P3/PPQ2PP1/R3K1NR b KQ -|e7g5 e4h7 g8h8 h7g8 h8g8 c2h7|1231|HAKO|\n6k1/5Npp/5n2/1b2N3/1q1P4/p3P1P1/Q4P1P/2r2BK1 b - -|b5f1 f7h6 g8f8 a2f7|1265|AD|\n4r1k1/1p5p/1p1p1pp1/1B1P4/1P2qP2/P3P2b/3Q1K1P/2R5 w - -|b5e8 e4g2 f2e1 g2f1|1265||e\n4r1k1/pp3pp1/3q2b1/3p2Q1/3P4/PBP5/2P1r3/3K1RR1 w - -|b3d5 g6c2 d1c1 d6a3|1267||\n6k1/4Rp2/8/6P1/2p2P2/2Bb1K2/6r1/8 b - -|g2c2 e7e8 g8h7 e8h8 h7g6 h8h6 g6f5 h6f6|1278||e\n5b2/5p1k/6pp/4B3/2N1qP2/1PQr3P/6P1/5R1K w - -|c3b2 d3h3 h1g1 f8c5|1282|F|\n8/8/3Q2pk/8/3p2n1/1N6/Pq3rPP/4RRK1 w - -|b3d4 f2g2 g1h1 g2h2 d6h2 b2h2|1293||\n2k2bnr/ppp2ppp/3p4/3P4/3q2n1/1BN3B1/PPP3PP/R2QN1K1 w - -|g1f1 g4e3 f1e2 e3d1|1317|G|\n3r2k1/8/2R5/4bp2/pP2p3/Pq2P3/1P2QPP1/1BK5 w - -|e2c2 e5b2 c2b2 b3d1|1328|O|e\n8/5ppk/8/8/2p1b2p/2P1q2P/1Q4P1/5R1K w - -|f1g1 e3h3|1330|F|e\n3Q1kr1/8/4p3/4P2p/2pP1BqP/1PPb2P1/7K/8 b - -|f8g7 d8f6 g7h7 f6h6|1358||e\n5r2/1p4kp/p3Bnp1/6q1/P7/8/4NQ2/5RK1 w - -|f2g2 g5e3 g1h1 e3e6|1374|G|\n2r1kb2/1pq2pp1/p2p4/3BpPPQ/n7/P3B3/1PP2P2/1K1R4 w - -|g5g6 c7c2 b1a1 c2b2|1311||\n2r2rk1/p4p1p/1p1pp1p1/1Q2b1q1/4P3/2P1N2P/PP3PP1/R4RK1 w - -|e3g4 e5h2 g1h2 g5b5|1323|A|\n4K3/r6k/3b1p1p/4p2N/8/3p4/8/6R1 b - -|d3d2 h5f6 h7h8 g1g8|1344|r|e\n1k6/p2p3p/1p1P4/1N6/2P1np2/P7/1P4p1/1K4B1 w - -|b1c2 f4f3 b5d4 f3f2 g1f2 e4f2|1349|P|e\n2r2rk1/1p4pp/p3p3/3p1n2/1P4N1/P2Q3P/5qP1/1R2R2K b - -|f5g3 h1h2 f2f4 d3g3 f4g3 h2g3|1358||\n5rk1/1pp3pp/1nnb1q2/4p2B/4r3/P3B2N/2P2P2/R2Q1K1R b - -|b6c4 d1d5 g8h8 d5e4 c4e3 e4e3|1359|G|\n3r1bk1/1p3pp1/p2p3p/2q5/4QP2/P1B5/1PP5/1K5R b - -|f7f5 e4e6 g8h7 h1h6 g7h6 e6f7 f8g7 f7g7|1360|O|e\n5rk1/5p2/p2Q1Ppp/1p5q/4b3/1B6/P5PP/3R2K1 b - -|h5e2 d6f8 g8f8 d1d8|1364|HO|e\n5Q2/7k/p6p/1p2P3/3n4/1R3pPq/P4P1P/5RK1 w - -|b3f3 d4e2 g1h1 h3f1|1388|L|e\nb1rr3k/2p3pq/6RR/pQ2p3/1pB1P3/5P2/PPP5/1K6 b - -|g7h6 b5e5 h7g7 e5g7|1410||\n4rrk1/1b3p1p/pp1p1RnQ/8/2PNq3/1P6/PB4PP/5R1K w - -|f1g1 e4g2 g1g2 e8e1 f6f1 e1f1|1416|cKFO|\n8/pQp1rpkp/2R3p1/8/4q3/6P1/5P1P/6K1 b - -|e4f3 c6g6 f7g6 b7f3|1417|A|e\nr3k2r/pp3ppp/2pQbn2/8/4PP2/3B4/PPP3qP/2KR3R b kq -|a8d8 d6d8 e8d8 d3f1 d8c7 f1g2|1419|AO|\n4rk2/1p2R1p1/p4pQ1/3R4/8/8/2p2PKP/q7 b - -|f8e7 g6g7 e7e6 g7d7|1424||e\n5rk1/2p3p1/3b1qr1/1p1R4/p3Q2p/2P2N1P/PPB2PK1/R7 w - -|e4g6 f6f3 g2g1 f3f2 g1h1 f2h2|1457||\n6n1/6Rk/7P/3ppP2/8/1qp5/8/K1R5 b - -|h7h6 g7g6 h6h7 c1h1 g8h6 h1h6|1467|k|e\n2r2rk1/pR3pp1/4pn1p/4B1q1/2QP4/2P4P/P3RPP1/6K1 w - -|e5f6 g5c1 g1h2 c8c4|1477||\n5rk1/1p2qppp/r3p3/p2pBb2/B4nP1/P2PQ2P/1PP2P2/2R2RK1 w - -|g4f5 e7g5 e3g3 f4e2 g1g2 e2g3|1479|G|\n3q2rk/3n1p1p/3ppPpQ/2pN2P1/1pPnPR2/1P6/3N3P/6K1 b - -|d8f8 h6h7 h8h7 f4h4 f8h6 h4h6|1482|HKO|\n2r4r/p3bpk1/1p1qp3/3nN2P/4Q1P1/2pB4/P7/2R2RK1 b - -|c8f8 f1f7 f8f7 e4g6 g7f8 g6f7|1489|HO|\n4r2k/1p4pp/p4q2/3P4/2Q2p2/2P2P1P/P4P2/1R4K1 w - -|c4d4 f6g6 g1h2 g6b1|1493|G|e\n4RQ2/5p1k/B5p1/5b2/P1P2P2/2q3Pp/5P2/1r4K1 w - -|g1h2 b1h1 h2h1 c3f3 h1g1 f3g2|1494|HO|e\nr5k1/1p4pp/nn1p2r1/pN1P1p2/P1P1P3/BP5q/R3B3/3Q1RK1 w - -|g1f2 h3g3|1525|d|\n6K1/R7/6pk/7p/7P/8/p7/5r2 b - -|g6g5 a7a6 f1f6 a6f6|1532|2|e\n2k1r3/pp2P3/2p2bp1/q1P1p2p/4p3/2N3PP/P4P2/R1QB2K1 w - -|c3e4 a5e1 g1h2 e1e4|1490|G|r\n2b2r2/ppN1b1pp/1q4k1/3Q4/6Pn/8/PP1B1P1P/2R1R1K1 w - -|e1e7 b6f2 g1h1 f2f1 c1f1 f8f1|1512|KO|\nr1b1Rbk1/p2p1r2/2p2qBQ/3p4/8/8/PPP2PPP/5RK1 b - -|f7g7 g6h7 g7h7 h6f6|1527|AK|\n5k2/8/2Q4b/3r4/6p1/P3P3/q1P4P/2KR2NR w - -|c6d5 h6e3 d5d2 a2a1|1531|F|e\n3r2k1/3q1p1p/2n2Q2/p4R1p/7K/6P1/8/8 b - -|d7e7 f5g5 g8f8 f6h8|1539||e\n2rqr1k1/3nbppp/p3p3/1p2P3/3P4/3Q1NPP/P2N1P2/1RR3K1 b - -|e7g5 c1c8 d8c8 f3g5|1550||\n2rr2k1/1b2p2p/p5p1/1pqpn2P/3NP3/P1N3R1/2P2QP1/5R1K b - -|d8f8 f2f8 c8f8 f1f8 g8f8 d4e6 f8f7 e6c5|1552|HGFO|\n7k/p1b4p/2pq1p2/3p1Q2/3P4/6r1/P4P2/2B1RRK1 w - -|g1h1 g3g1 h1g1 d6h2|1571|HO|\n1r3rk1/p2n1ppp/2p1bn2/2q5/4N3/P5Q1/1B1P2PP/4RR1K b - -|c5e7 e4f6 d7f6 b2f6 e7f6 f1f6|1576|KF|\n8/6k1/6P1/3pP3/2p2P2/1K2P3/p6r/6R1 w - -|b3b4 h2b2 b4a3 b2b1 a3a2 b1g1|1585|2|e\n2r3k1/p3Qppp/1b2p3/4P3/1P6/P7/1q3PPP/3R1RK1 w - -|d1d7 b2f2 f1f2 c8c1 d7d1 c1d1|1622|FO|e\n1r6/5pk1/1q2p3/p2pP1PQ/P1pP4/3b4/r2N3R/2R4K b - -|b6d4 h5h6 g7g8 h6h8|1642||\n5rk1/pp5p/2b1pBp1/3pPn1Q/8/1Pq2B1P/P7/6RK b - -|d5d4 g1g6 h7g6 h5g6 f5g7 g6g7|1646|KO|\n3r2rk/pp5p/5RbB/4q3/4P1Q1/3n4/PP4B1/5R1K b - -|g6h5 h6g7 g8g7 f6f8 d8f8 f1f8 g7g8 f8g8|1649|O|\n8/pkp5/1pn2p2/3r4/3Pq3/1PB3Q1/2PR2PP/6K1 w - -|g3d3 e4e1 d3f1 e1e3 f1f2 e3c3|1653|G|e\n3r1rk1/pp3ppp/2p5/2Pnq3/1P6/P3PB1P/2Q2P2/3R1RK1 w - -|d1d4 d5e3 f2e3 e5e3|1678|K|\n5k2/8/p3p3/1p1pPp1Q/nP1N1P2/1K6/P1P5/6r1 w - -|h5h7 g1g3 d4f3 g3f3 c2c3 f3c3|1696|j|e\nrn5r/p3k2p/1p2Pn2/2P3p1/1B2pN2/P5P1/1P5P/R3K2R b KQ -|g5f4 c5b6 e7e6 b6b7|1700|PA|\n3r1r2/p1Qn1pRp/4k3/8/K1Nq1B2/1P6/P4P1P/8 b - -|d4g7 c7d6 e6f5 c4e3 f5e4 d6d5 e4f4 d5f5|1710|kO|\n6k1/1R3p2/4p1pp/1Q6/1p1q4/2b2P1P/r5P1/5N1K b - -|d4f2 b5e8 g8h7 e8f7 c3g7 f7g7|1711|L|e\n3r2rk/ppp3p1/6Qp/2b5/4pq2/2B4P/PPP3RP/1K4R1 b - -|c5g1 c3g7 g8g7 g6g7|1713|K|\n1b6/5p2/1p1q1p2/p1pB1P1k/2Pp1P2/1P4QP/P5P1/7K b - -|d6f4 d5f7 h5h6 g3g6|1717||e\nr5k1/4bpp1/4p1p1/3pB3/2qP4/2P4R/5PPP/2Q3K1 b - -|c4e2 h3h8 g8h8 c1h6 h8g8 h6g7|1719|HFO|e\nr4rk1/7p/4pBp1/6RP/P7/1P2b3/1K6/5R2 w - -|g5g3 f8f6 f1f6 e3d4 b2a3 d4f6|1730|HGO|e\n1r6/7R/3Nk3/2P1pp1p/6pP/1p2P1P1/5P2/6K1 w - -|h7h6 e6d5 c5c6 b3b2|1692|PV|e\n4Rbk1/1p3Rp1/6Pr/p6p/8/7P/r4nP1/6K1 b - -|h6g6 f7f8 g8h7 f8h8|1702||e\nr4rk1/pp2p2p/6pB/2p1Rp1q/2Pn3P/3P1bP1/PP3PB1/R2Q2K1 w - -|g2f3 d4f3 g1f1 f3e5 d1h5 g6h5|1706|G|\nr3k2r/p1p2pp1/2p1p2p/8/3PKb2/P4PqP/1PQ3P1/RNB2R2 w kq -|c1f4 g3g6 e4e3 g6c2|1709|S|\n2r4k/4Bp1p/bbq1pPp1/p3P3/P3P3/6P1/2pQ2BP/2R4K b - -|c6a4 d2h6 c8g8 e7f8 g6g5 f8g7 g8g7 h6g7|1716|Kq|\n6rk/pp3p1p/4P3/1Q6/3Pp3/P6q/1P6/R4RK1 w - -|g1f2 g8g2 f2e1 h3e3 e1d1 e3d2|1724|k|e\n2r5/1p1r1k2/4R1R1/3p1N2/4n3/P1p3P1/7P/6K1 b - -|c3c2 f5h6 f7f8 g6g8|1726||e\n2r5/1RP5/3K1n1p/bN4pk/8/4PP2/6PP/8 w - -|b7b8 a5c7 b5c7 c8b8|1728|G|e\n5r1k/2p5/1p1b1r1p/3Q4/p1P1Rp2/P1B2P2/1PK5/5q2 b - -|f1f3 c3f6 f8f6 e4e8 f6f8 e8f8 d6f8 d5f3|1732|k|\n7Q/7p/2p1pk2/1pbp4/6P1/1P2qB1K/1P6/8 b - -|f6g5 h8g7 g5f4 g7f6|1750||e\n7r/p4Q2/3pBb2/6k1/2PP3q/P3Pp2/8/2R2RK1 w - -|f1f3 h4h1 g1f2 h8h2 f2g3 h1g2|1758|kG|\n6r1/pp2kprp/4pp2/2Pp4/1P3qb1/2PB1P2/P1QN3P/4RRK1 w - -|f3g4 g7g4 g1h1 f4h2 h1h2 g4h4|1774|HKO|\nr4rk1/pR2Qppp/1nq1p3/3pP3/3P4/5N2/P4PPP/5RK1 w - -|b7a7 b6c8 a7a8 c8e7|1805|G|\nr3kb1r/p4pp1/1qb2n1p/3p4/B1p5/P7/1PP2PPP/RNBQK2R w KQkq -|c1e3 b6a5 b1c3 c6a4|1808|G|\nr1b1k2r/1pp2ppp/p2p1q2/4p2Q/1PB1P3/P2PP3/2P3PP/5RK1 b kq -|f6e7 f1f7 g7g6 f7e7|1811||\nr7/p4pkp/1p2q1p1/2p1P3/5n2/P2PRP1P/1RP2P1K/Q7 w - -|h2g3 e6h3 g3f4 h3h4|1824|O|e\n8/8/R4k1p/3pp3/5pP1/2q2P1P/5K2/R7 b - -|f6g5 h3h4 g5h4 a1h1 h4g5 h1h5|1838|H|e\n6rk/p1q5/1pP5/4b3/2P1Q3/1PN4r/P4PP1/2R2RK1 w - -|c3d5 e5h2 g1h1 h2g1 h1g1 c7h2|1841|HAFO|\n8/6p1/2N2k2/6p1/rp4K1/6P1/2n5/5R2 b - -|f6g6 c6e7 g6h7 f1h1|1849|a|e\n5rk1/q5bp/p5p1/P3p2n/1N2P3/2r4P/2PBQ1P1/1R2R2K w - -|e2a6 c3h3 g2h3 h5g3 h1h2 a7f2|1875|KO|\n7K/5k1P/3p4/p7/1pPp4/1P6/1P6/8 w - -|c4c5 d4d3 c5c6 d3d2 c6c7 d2d1q c7c8q d1d4|1876|P1U|e\n8/5R2/2p1k1rR/3pNp2/pp1P4/1P6/P1P3r1/1K6 w - -|e5g6 g2g1 b1b2 a4a3|1877||e\n3r2k1/bp3p1p/p1p1b1p1/2P1p3/NP2P3/P2B1P1P/6PK/5R2 w - -|f1d1 e6b3 d3c2 d8d1 c2d1 b3d1|1885|GR|e\nrn2k2r/1bqp1ppp/4pn2/1N6/4P3/P3BP2/1PP1B1Pb/R2Q1R1K b kq -|c7e5 f3f4 e5b5 e2b5|1922||\n8/5N2/6p1/1p1p4/6P1/nk2P3/3K1P1P/8 w - -|f7e5 a3c4 e5c4 d5c4|1837|5|e\nr4rk1/1b3pp1/p3p1qp/4P3/8/2P3RR/P1PQ2PP/7K b - -|g6f5 g3g7 g8g7 d2h6 g7g8 h6h8|1847|HKO|\n8/1Q3pk1/p4p1p/2p5/P1B2b2/3P1P1q/2P2P2/1R5K w - -|h1g1 f4h2 g1h1 h2g3 h1g1 h3h2 g1f1 h2f2|1853|A|e\n3r1r1k/p5pp/8/3B4/QPP2p2/P1q3P1/4RP1P/3R1K2 w - -|f1g2 f4f3 d5f3 c3f3 g2g1 f3e2|1859|G|\n6k1/ppp3pp/3pr3/b7/3P4/2n2P2/PP3P1P/R1B1K1R1 w Q -|e1d2 c3e2 d2d3 e2g1|1886|A|e\nr5r1/pp2kp2/1p1Np2p/3pP3/QP1P1P1q/B1P2Rn1/6P1/R3N1K1 w - -|b4b5 h4h1 g1f2 h1f1 f2e3 f1e2|1893|K|\nr7/ppk3Q1/5p2/8/5P1r/2PpP2p/PP2q3/6RK b - -|c7b6 g7f6 b6a5 g1g5 b7b5 b2b4 a5a4 f6a6|1896|kG|e\n4R3/1b4rk/pp1q2pb/2p5/3p1PRQ/P2P3P/1P5K/8 b - -|d6c6 h4h6 h7h6 g4h4|1900|HO|\n2R5/6k1/5pp1/2b3n1/7p/2B2BP1/PPr1PP1P/6K1 w - -|c8c5 c2c1 c3e1 c1e1 g1g2 h4h3|1905||e\nr3r1k1/1pp1qp2/p2b3p/3Pp1pn/P3P1b1/2N2NK1/1PB2P2/R2QR3 w - -|g3g4 e7d7 g4h5 d7h3 f3h4 h3h4|1909|O|\nrnkq1bnr/pbp3pp/1p6/4Q3/2B1P3/2N5/PPPP2PP/R1B2RK1 b - -|b8c6 e5f5 c8b8 f5f8|1921||\nr4r1k/p6q/1p2Bp2/2p5/3p4/1P3Q2/P1P2PPP/R5K1 b - -|h7c2 e6f5 c2f5 f3f5|1922|A|r\n2r1k3/pp3p1p/4p3/2q2RQ1/7P/P7/1PP1R1P1/1K1r4 w - -|b1a2 c5c4 b2b3 c4c2 e2c2 c8c2|1933|GO|e\n2kr3r/ppp2pp1/4b2p/3P4/2P5/7P/Pq1bKPP1/1R1Q1B1R b - -|e6d5 b1b2 h8e8 e2d2 d5f3 f1d3 f3d1 h1d1|1954|h|\nr1b1r1k1/ppp2ppp/8/4b3/8/1PN1P1q1/PBPPQ1B1/R4RK1 w - -|e2f3 g3h2 g1f2 h2h4 f2e2 c8g4|1962|kKF|\nr4bk1/2r2p1p/1p2p1p1/1p1pPP2/nPnP2P1/PK3N1P/R5B1/2B4R w - -|f5e6 c4a5 b4a5 c7c3|1974|cjO|\nr5k1/pp2qpp1/5nnp/2pp4/3Q1P2/P1N2BPP/1PP3PK/5R2 w - -|c3d5 c5d4 d5e7 g6e7|1999||\n8/1n6/8/p1NK4/P5k1/8/8/8 b - -|b7d8 c5b3 d8b7 d5c6|2001|5|e\n2r2rk1/pRB1pp1p/6p1/3P3n/2P5/3BPN2/P1P3q1/3QK3 w - -|b7a7 c8c7 a7c7 g2g3 e1d2 g3c7|2002|HkGO|\n8/p2R1k2/1p3p2/7p/4Bqrn/P1P5/2P2PP1/4R1K1 b - -|f7g8 e4d5 g8h8 e1e8 g4g8 e8g8|2007|k|e\n8/3p1k1p/8/4Q2p/p4P1P/6P1/P4RK1/2rq4 w - -|f2e2 d1f1 g2h2 f1h1|2020||e\nrnbqr1k1/ppppbppp/8/6Bn/3P4/8/PPP1QPP1/RN2KBNR w KQ -|e2h5 e7b4 e1d1 e8e1|2028|AD|\n8/1pp1k1pp/pbnn1p2/5P2/2B1KBP1/2P2N1P/PP6/8 w - -|e4d5 c6b4 c3b4 c7c6|2029|O|e\n8/8/2R2R1p/4p2k/2p5/2Pq1P2/5K2/8 b - -|d3c3 f6f5 h5h4 c6h6|2047|LA|e\nr1bk1r2/ppp2Bpp/8/2b5/3Nn3/4B3/PP3PPP/3R1RK1 b - -|f8f7 d4c6 d8e8 d1d8|1980|AD|\n8/8/5p1p/p1k1p3/P1P3P1/3K4/7P/8 w - -|h2h4 c5b4 h4h5 b4a4 d3c3 e5e4|1983|V1|e\n2b2rk1/8/2Q3p1/3Nb1Np/1pP1PRPP/4p3/1q6/6K1 b - -|e5f4 c6g6 b2g7 d5e7 g8h8 g6h5 g7h6 h5h6|1999|kF|\n5R1k/8/6pN/p1p1r3/7R/7P/PPq2P1K/8 b - -|h8g7 f8f7 g7h8 h6f5 h8g8 f7g7 g8f8 h4h8|2017|A|e\n1rb2rk1/p1qnppb1/2p2np1/3P2Np/2BP3P/1Q2BP2/PPP1N1P1/R3K2R w KQ -|d5d6 b8b3 d6c7 b3e3|2022||\n8/p7/1kp1q3/1p6/5Q1P/5KP1/8/8 b - -|a7a5 f4e3 e6e3 f3e3 b6c5 h4h5|2032|V3|e\n6k1/bp6/8/p5pp/2Pr4/PP2p1PK/1R3r2/2B1RB2 w - -|b2e2 d4h4 g3h4 g5g4 h3g3 a7b8|2061|O|\nr1b5/ppp3Qp/3kpr2/2b5/3qP3/8/PP2K1PP/RNB4R w - -|h1d1 f6f2 e2e1 f2f1 e1f1 d4d1|2064|HLk|\n2rr2k1/pp2ppbp/nq2b1p1/3pP3/2P2PP1/1P1Q4/PB1NB2P/2R2R1K w - -|b2d4 d5c4 d4b6 c4d3 b6d8 d3e2|2069|P|\nr5k1/pp3rP1/2nq4/2pp4/P2Pp2P/2PQP2R/1P1N4/2KR4 w - -|d4c5 d6e6 d3e2 e6h3 e2h5 f7g7|2074||\n6k1/2b2ppp/4p3/2Q3P1/4qPKP/8/2P5/3R4 w - -|c5c7 e4g2 g4h5 g2e2|2086||e\n5rk1/5p1p/1q1p2p1/4b3/R3Pn2/5Q1P/R4PP1/3B2K1 w - -|d1e2 f4e2 f3e2 b6b1 e2f1 e5h2 g1h2 b1f1|2100|L|\nr1b1kr2/pppp2pp/4q1n1/4P2Q/3P4/1P6/P2N2PP/R4R1K b q -|b7b6 f1f8 e8f8 h5f3 f8e8 f3a8|2104|HGF|\n5k2/1r4Rp/3q3P/3pNP2/n2Pn3/1r2B3/K3Q3/N5R1 w - -|a1b3 e4c3 a2a1 d6a3 e2a2 a3a2|2105|kG|\n7k/5Kp1/4P3/1Q6/3Pq2P/8/1p6/8 b - -|b2b1q b5e8 h8h7 e8g8 h7h6 g8g7 h6h5 g7g5|2135|3|e\n8/8/2k1N1p1/P1PpKp2/4n3/8/6P1/8 b - -|e4c5 e6c5 c6c5 a5a6 c5b6 e5d5|2145|5|e\n1R3rr1/pR6/3pkp1p/P1b1p1p1/2P1P1Q1/3PqP1P/6P1/7K b - -|f6f5 b8e8 f8e8 g4f5|2149|LO|\nr2q1r2/1p1nb2k/8/p1ppNRp1/3P4/2PQP3/PP4PP/R5K1 b - -|h7g7 f5f7 f8f7 d3g6 g7h8 e5f7|2164|HckO|\n1r4k1/pp4pp/2n3q1/3N1r2/3n4/4Q3/PP1N1PPP/2R2RK1 w - -|e3d4 c6d4 d5e7 g8f7 e7g6 d4e2 g1h1 e2c1|2167|Gh|\n5rk1/3P3p/R1P1p1p1/4P3/5r2/8/4p2P/1R4K1 w - -|c6c7 f4g4 g1h1 f8f1 b1f1 e2f1q|2212|PU2|e\nr2qk2r/pp1n1pp1/2p1p1p1/7n/2BPN3/4B3/PPP2PPb/R2Q1RK1 w kq -|g1h2 d8h4 h2g1 h4h1 g1h1 h5g3 h1g1 h8h1|2216|HDGO|\n4Qb1r/pk3rp1/1p6/2p5/2P2Bn1/3PR3/PP2n1PP/5RK1 w - -|g1h1 h8h2 f4h2 f7f1 h2g1 f1g1|2220|K|\n8/5p2/4b1p1/3k3p/B1p2P1P/1pP3P1/1K3P2/8 w - -|a4b5 d5e4 b5c6 e4d3 f4f5 e6f5|2223|4V|e\nr1b2rk1/ppp2ppp/3p4/n7/2P5/P1N1P1P1/3P1PBP/q1BQK2R b K -|a5b3 d1b3 a1c1 e1e2 c1h1 g2h1|2234|T|\n5r2/1p3kn1/3Q2p1/q5P1/b3P3/2r2P1B/PP6/1K5R b - -|c3c6 h3e6 g7e6 d6d7 f7g8 d7h7|2159|O|\n5rk1/R4p2/R2P2pp/8/p4r2/7P/6P1/6K1 b - -|f8d8 a7a8 d8f8 a8f8 g8f8 a6a8 f8g7 d6d7|2170|PH2|e\n8/4Q1pk/6qp/3p2n1/1N1B4/2P4P/PP3PP1/6K1 w - -|b4d5 g5f3 g1f1 g6d3 e7e2 d3b1 e2d1 b1d1|2171|F|e\n2r1r3/1p1n1kbp/p2Pp1p1/q5B1/4R2Q/8/PP3PPP/R5K1 b - -|c8c5 b2b4 a5a3 b4c5|2196|G|\n8/1p2k3/r1r2p1p/1K1pP3/1P3P1R/p3P3/P6R/8 w - -|e5f6 e7d6 e3e4 c6b6|2200|V2|e\n2r1r1k1/1pq3p1/p2R3p/P1Pb4/3Q4/7P/4B1P1/R5K1 b - -|c7c5 d4c5 c8c5 d6d5 c5d5 e2c4|2215|FO|\nr1b1k2r/pp1nb1pp/2n1p3/3pP2Q/1P1q1N2/P2B4/6PP/RNB1K2R b KQkq -|g7g6 d3g6 h7g6 h5g6 e8f8 f4e6|2223|k|\n2r1r2k/pp2q3/8/5R1p/1Pp2P2/3p3P/P2R1QP1/6K1 b - -|e7e3 f5f8 h8g7 f2e3|2227||e\nr4r1k/pp3p2/7q/3ppB2/3pPb2/2P2N2/PP2KP2/R3R1Q1 w - -|g1g2 h6a6 c3c4 a6c4 e2d1 c4d3 f3d2 d3d2|2228||\nr1b3k1/pp2ppbp/2N3p1/7n/8/4B1P1/PqP1PPBP/1R1R2K1 b - -|b2c3 d1d8 g7f8 e3h6|2233|F|\n8/7p/5N2/2k2K1P/p7/8/8/8 w - -|f6e4 c5b4 h5h6 a4a3 e4f6 a3a2|2280|PV5|e\n3r1r1Q/4qk1R/2p2p2/p1p5/Pp2P1P1/1P1P3P/2P5/7K b - -|f7g6 h7g7 e7g7 h8h5|2294|cGO|e\n6k1/4bp2/2Bp4/3P1p2/1p1QP1qp/6P1/1P3P1P/6K1 w - -|d4a7 g4d1 g1g2 h4h3 g2h3 d1f1|2306|H|e\nr4rk1/5ppp/pb6/npp1P3/4QP1N/2P4R/PP1q2PP/R6K b - -|a8d8 e4h7 g8h7 h4f5 h7g6 f5e7|2308|AKO|\nr2q1rb1/1ppn2kp/3p1pp1/3Pp3/p3P2N/2P1P1RQ/PP1N2PP/5RK1 b - -|g8f7 h4f5 g7h8 h3h6 f8g8 h6h7 h8h7 g3h3|2315|HcFO|\n4rrk1/pp1b3p/2nqp1p1/3p2Nn/3P4/P1NB4/1P2QPPP/2R1R1K1 w - -|g5h7 h5f4 e2d2 g8h7|2325|z|\nr4nk1/6pp/2p5/1p1p2P1/2nPp2P/1qN1P3/P4Q2/KN3R2 b - -|f8e6 f2f7 g8h8 f1f2 b3b4 f7e6|2329|cGq|\nr4k2/5p1p/p2p2pN/8/6Q1/5N1P/1r3qPK/4R3 b - -|a8a7 e1e8 f8e8 g4c8 e8e7 h6g8|2345|HO|\n6r1/3b1p1k/1Pp4p/N1Pp4/4p3/N3PnnP/P1Q3K1/7R w - -|h1h2 g3h1 g2f1 g8g1 f1e2 g1e1|2353|Aj|\nrnbr1k2/pp4pp/2p5/4B1N1/2B5/8/PPP1R1PP/2K4n b - -|c8g4 e5d6 d8d6 g5h7|2395|O|\n2bq1rk1/2p2ppp/4p3/2PpP3/3n4/2NB4/5PPP/3Q1RK1 b - -|f7f5 d1a4 d4f3 g2f3 d8g5 g1h1|2410|T|\n6k1/1p3p2/p1b1r1pQ/2bN1p2/3p1P2/1P3R1P/Pr4PK/5R2 w - -|d5c7 e6e2 h6g5 c5e7 g5g3 e7h4|2412||\n1rb1N1r1/p3Q1bk/6p1/3Rp1B1/4P3/1p6/1PPKB1PP/7q b - -|h1g2 e7g7 g8g7 e8f6 h7h8 d5d8 g7g8 d8g8|2414|rO|\n8/7p/4ppp1/ppk2P2/4K1P1/PP2P1P1/8/8 b - -|e6e5 f5g6 h7g6 g4g5 f6f5 e4e5|2417|1|e\n3r3r/2pn4/1pkppq2/5pp1/2QP3P/2P3P1/2P1PP2/R3K2R b KQ -|c6b7 a1a7 b7a7 c4c7|2323|HLO|\n5knr/4qBbp/p5p1/2p5/2Q2B2/8/Prp2P1P/2K1R2R b - -|e7f7 f4d6 g8e7 c4f7 f8f7 e1e7|2325|Hkz|\n8/2k5/4bp2/1BP1p1p1/1p1pP1P1/pP3P2/P1K5/8 w - -|b5e8 d4d3 c2d3 e6b3|2330|4L|e\nr4rk1/pp4R1/2p1R3/2bp3Q/5P2/7P/Pqn3PB/7K b - -|g8g7 h5g5 g7h8 e6h6|2337||\n6k1/p4p2/1p3Pp1/3Q1n2/q2P1P2/4r2P/7P/3RR1K1 w - -|e1e3 a4d1 g1f2 d1f1 f2f1 f5e3 f1e2 e3d5|2339|HGh|e\nr1bq1r2/pp3pp1/2n3k1/2ppn1R1/3P2Q1/2P5/PP4PP/RNB3K1 b - -|g6h7 g5g7 h7h8 g7g8 f8g8 g4h5 h8g7 h5h6|2356|dO|\n7Q/p2r4/P5p1/3qp1kp/2p4P/8/5PPK/8 b - -|g5g4 h8f6 e5e4 f2f3 e4f3 g2f3 d5f3 f6g5|2358||e\n5r1k/ppp3bp/2n3p1/3Q4/5N2/6PP/P1q2P2/3R2K1 b - -|f8d8 d5d8 c6d8 d1d8 g7f8 d8f8 h8g7 f4e6 g7h6 f8f4 c2c1 g1h2|2359|cq|\n4r2k/3R2bp/8/pQ3N2/4q3/4n3/PP1K4/7R w - -|d7g7 e4c2 d2e1 e3g2 e1f1 e8e1|2365|ADk|\nr1bqk2r/ppp2ppp/3p4/2b1n3/4P1n1/2NP1N2/PPP1B1PP/R1BQK2R w KQkq -|f3e5 d8h4 g2g3 c5f2 e1f1 h4h3|2398|k|\n4rBQ1/pb1p2pp/n1p5/1qp3P1/3k4/7B/P6P/RN2K1NR w KQ -|e1d2 b5d3 d2c1 e8e1 c1b2 e1b1 a1b1 d3c3|2411|dkO|\n2Nr3k/pp4pp/5p2/4K3/2Q1PP2/6qP/PP6/R6R w - -|e5f5 g3g6 f5e6 f6f5 e6e7 g6e8|2418|A|e\n8/5p2/5Pk1/1P5p/2R2p1P/6r1/7K/8 b - -|g3g4 b5b6 g4h4 h2g1 h4h3 c4b4|2418|2|e\nrn3rk1/p1pp2pp/1p2p3/8/1P6/2NB3q/1PP1KP1n/R1BQ1R2 w - -|f1h1 h3f3 e2d2 f3f4 d2e1 f4f2|2470||\n8/p7/1p2k1pp/2pp4/3PpKPP/P1P1P3/1P6/8 b - -|e6f6 g4g5 h6g5 h4g5 f6e6 d4c5|2507|1|e\nr4k2/p5r1/1pp2R1Q/4Np2/3qn3/8/PPP3PP/4R2K b - -|e4f6 e5g6 f8g8 h6h8 g8f7 e1e7 f7g6 e7g7|2510|k|\n1r2k2r/Q3np1p/2qp2p1/2pNbb2/p1P2N2/4B3/PP4PP/R4RK1 b k -|e7d5 a7b8 e8d7 b8a7|2518|h|\nr4rk1/pp3ppp/4pq2/1B1pn3/4b3/BP6/P1PQ1PPP/R3R1K1 w - -|a3f8 f6g6 e1e4 e5f3 g1h1 f3d2|2530|FO|\n2qr2k1/5ppp/2p4r/8/NPQ3n1/4P1P1/5PKP/R1B4R w - -|a4c5 g4e5 c4e2 c8h3 g2g1 h6d6|2537|cV|\n7k/pQP3p1/5p1p/8/2B5/2N5/PP1q1KPP/4r3 w - -|f2g3 e1e3 b7f3 d2d6 g3f2 e3f3|2546|kF|e\nr2r2k1/pB2pp1p/6p1/q3b3/3B4/7P/P4PP1/1R1Q1RK1 b - -|d8d4 d1e1 a5e1 f1e1 a8b8 e1e5|2547||\n8/8/6k1/5p2/1r5P/1r4P1/1p4RK/1R6 w - -|h2h3 b4h4 h3h4 b3b8 g3g4 f5f4 g4g5 g6f5 g5g6 b8h8|2551|cFq2O|e\n1n2r3/3k4/2p2BQ1/pp3p2/P2Pqb2/8/1PP2P2/1K4R1 b - -|b8a6 g6f7 d7c8 f6e5|2553||\nr4rk1/p1p2p1p/2p2BpP/5b2/7Q/q1P2P2/P1P3P1/1K1R1BNR w - -|f6e7 a8b8 e7b4 a3c3|2602|F|\nr1b2rk1/p5pp/2p1p1q1/2pp4/N5n1/3P1N2/PPPQ1PPP/R3R2K w - -|a4c5 g6h5 d2g5 g4f2 h1g1 h5f3|2525|AK|\nr2q1rk1/p1R4p/1pQp2p1/3PbN2/8/8/PP3PPP/4R1K1 b - -|g6f5 e1e5 d6e5 c6e6 g8h8 c7e7 d8e7 e6e7|2544|KO|\nr5rk/pp3Qbp/2pB4/2P5/3qp2R/7P/PP4PK/8 b - -|a8d8 h4h7 h8h7 f7f5 h7h8 f5h5 g7h6 h5h6|2555|HO|\n4rr1k/5q2/p1R4P/1p6/1K3p2/2Q5/Pp3P2/8 b - -|f7f6 c6f6 b2b1q b4c5 e8e5 c3e5|2561||e\nr3r1kb/1b3p2/p2p2NB/1p4Q1/4p3/2P1KP2/q5P1/3R4 b - -|e4f3 g6e7 g8h7 g5f5 h7h6 d1h1 h6g7 f5g5 g7f8 h1h8|2575|LDO|\n2k4r/1pp2p2/P2p3p/7b/P1B1P3/3R1P1q/8/3Q1R1K w - -|h1g1 h3g3 g1h1 g3h4 h1g1 h8g8|2576|k|\n7r/p2r4/PpNp2p1/1PnPpkPp/2P2p1K/5P2/4R3/4R3 b - -|h8e8 e2e5 d6e5 e1e5 e8e5 c6d4|2577|O|e\n4r1k1/1pp2pp1/1pp5/2q1r2p/6P1/P1PP3P/2PQB3/2K1RR2 w - -|c1b2 c5a3 b2a3 e8a8 a3b4 e5b5 b4c4 a8a4|2585|HO|\n5rk1/3P3p/bq2p1p1/p3Q3/4B3/1P4P1/P2R1r1P/4R1K1 w - -|d7d8q f2e2 d8b6 e2e1 g1g2 a6f1 g2h1 f1h3 b6g1 e1g1 h1g1 f8f1|2586|HAO|\n2r3k1/7p/5Rp1/p2pP3/3Pb2K/1q2B1R1/2r5/6Q1 b - -|c8c7 f6f8 g8f8 e3h6 f8e8 g3b3|2589|HAO|\n3r3r/pp1b1k2/3b4/8/3PQ3/2P3q1/PP4B1/5RK1 b - -|f7g8 e4d5 g8h7 d5h5 h7g7 h5f7 g7h6 f1f6 h6g5 f6g6|2633|k|\n4r3/p1p3pk/1p2p1np/2qP3Q/3N1r2/2P5/PP3PPP/3RR1K1 w - -|e1e6 e8e6 b2b4 e6e1 d1e1 c5c3|2648||\n4R3/8/2PP4/5pk1/P3p2p/5p1P/3r4/7K b - -|d2d6 e8g8 g5f4 c6c7 d6d1 g8g1|2689|P2|e\n8/p4pk1/Pp4pp/1bp1N1Pq/2P2P2/7P/5Q1K/8 b - -|b5a6 f2b2 g7f8 e5d7 f8e7 d7f6|2703||e\nrn1q1r1k/pb4p1/1p1bp3/2ppp3/3P4/2PBPNP1/PP2KPP1/R6Q b - -|h8g8 h1h7 g8f7 d3g6 f7f6 d4e5 d6e5 h7h4 f6g6 f3e5 g6f5 h4f4|2713|LG|\nr3r1k1/1p4pp/1n1qPR2/p2p4/6N1/1P5P/P2Q2P1/R6K b - -|g7f6 g4h6 g8f8 h6f5|2717||\n4r3/pp4pk/2p4p/3p4/5Rpq/1BQP4/PPP1r1P1/5RK1 w - -|f4f7 e8e5 c3e5 e2e5|2727|q|\n6k1/p7/1pB5/r1P2pp1/PK1P3p/8/1P4P1/8 b - -|g5g4 c6b7 h4h3 g2h3|2790|G|r\n8/8/8/1k6/5RP1/r5r1/2R2p2/5K2 b - -|a3f3 f4f3 g3f3 c2f2 f3b3 f1g2 b5c5 f2f3|2803|2|e\n8/8/2b5/7P/4k1PK/8/5P2/8 b - -|e4e5 h4g5 e5e6 f2f4|2816|4V|e\nr1bq1rk1/3n1p1n/2pb3Q/p3P3/1p2P3/1B3N2/PPP1N1PP/R4RK1 b - -|d7e5 f3e5 d6e5 b3f7 g8h8 f7g6 a8a7 g6h7|2817||\nkn3Rr1/1p6/pP2p1q1/P1QpP3/2bP3p/6P1/3R1PK1/8 w - -|c5d6 g8f8 d6f8 g6e4 f2f3 e4e1 d2f2 h4h3 g2h3 e1f2|2841|LF|\n1r3rk1/3b1pp1/p3q2p/1pp2P1R/4P3/P7/1PP1Q1P1/1K5R b - -|e6c4 h5h6 g7h6 e2g4 g8h7 g4f4 b8b6 f5f6|2863|KO|\n5n2/8/8/2Pk3K/4p2P/6P1/5P2/8 b - -|f8e6 c5c6 d5c6 h5g6|2941|V5|e".split("\n"),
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
