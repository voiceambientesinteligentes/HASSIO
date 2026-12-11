# Blue View: relatório de pontos paralelos (principal ↔ V.)

Histórico gerado em 11/12/2026, 17:24, a partir do HA (192.168.2.22). A fonte são as automações "Sincronizar" (modo queued), que espelham on/off entre as teclas de cada grupo. A primeira tecla de cada grupo é a principal.

Total: **33 grupos**, 33 ligados, 87 teclas envolvidas.

## Adega

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.sl.tv L.Adega | `switch.int_sl_tv_l2` | int.esp.gourm V.L.Adega (`switch.int_esp_gourm_l2`)<br>int.h.entr V.L.Adega. (`switch.int_h_entr_l6`) | `voice_social_sync_l_adega` |

## Area de Servico

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| Int.01.area.serv L.Area.Serv | `switch.int_01_area_serv` | Int.02.area.serv V.L.Area.Serv (`switch.int_02_area_serv`) | `voice_serv_sync_l_area_serv` |

## Corredor

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.03.corr.01 L.Corr.1 | `switch.int_03_corr_01_l2` | int.01.corr.01 V.L.Corr.1 (`switch.int_01_corr_01`)<br>int.02.corr.01 V.L.Corr.1 (`switch.int_02_corr_01`)<br>int.01.corr.02 V.L.Corr.1 (`switch.int_01_corr_02_right`)<br>int.h.entr V.L.Corr.01 (`switch.int_h_entr_l1`) | `voice_corr_sync_l_corr_1` |
| int.01.corr.02 L.Corr.2 | `switch.int_01_corr_02_center` | int.02.corr.02 V.L.Corr.2 (`switch.int_02_corr_02_l1`)<br>int.03.corr.01 V.L.corr.2 (`switch.int_03_corr_01_l4`) | `voice_corr_sync_l_corr_2` |
| int.02.corr.02 Ld.Corr.2 | `switch.int_02_corr_02_l2` | int.01.corr.02 V.Ld.Corr.2 (`switch.int_01_corr_02_left`) | `voice_corr_sync_ld_corr_2` |

## Espaco Gourmet

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.sl.tv L.Esp.Gourm. | `switch.int_sl_tv_l1` | int.esp.gourm V.L.Esp.Gourm (`switch.int_esp_gourm_l1`)<br>int.h.entr V.L.Esp.Gourm (`switch.int_h_entr_l5`) | `voice_social_sync_l_esp_gourm` |

## Sala de Jantar

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.sl.tv L.Sl.Jan. | `switch.int_sl_tv_l4` | int.esp.gourm V.L.Sl.Jan (`switch.int_esp_gourm_l5`)<br>int.h.entr V.L.Sl.Jan. (`switch.int_h_entr_l8`) | `voice_social_sync_l_sl_jan` |
| int.sl.tv Ld.Sl.Jan | `switch.int_sl_tv_l3` | int.h.entr V.Ld.Sl.Jan. (`switch.int_h_entr_l7`) | `voice_social_sync_ld_sl_jan` |
| int.sl.tv Lustr.Sl.Jan | `switch.int_sl_tv_l5` | int.esp.gourm V.Lustr.Sl.Jan (`switch.int_esp_gourm_l6`) | `voice_social_sync_lustr_sl_jan` |

## Sala de TV

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.sl.tv L.Sl.T.v. | `switch.int_sl_tv_l8` | int.esp.gourm V.L.Sl.T.v (`switch.int_esp_gourm_l7`)<br>int.h.entr V.L.Sl.T.v. (`switch.int_h_entr_l4`) | `voice_social_sync_l_sl_tv` |
| int.03.corr.01 Ld.Sl.T.v. | `switch.int_03_corr_01_l3` | int.sl.tv V.Ld.Sl.T.v. (`switch.int_sl_tv_l7`)<br>int.esp.gourm V.Ld.Sl.T.v. (`switch.int_esp_gourm_l8`)<br>int.h.entr V.Ld.Sl.T.v. (`switch.int_h_entr_l3`) | `voice_social_sync_ld_sl_tv` |
| int.sl.tv Pend.Sl.T.V. | `switch.int_sl_tv_l6` | int.h.entr V.Pend.Sl.Tv. (`switch.int_h_entr_l2`) | `voice_social_sync_pend_sl_tv` |

## Suite 02

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.cab.dir.s.02 Arand.S.2 | `switch.int_cab_dir_s_02_l1` | int.s.02 V.Arand.S.2 (`switch.int_s_02_l1`)<br>int.cab.esq.s.02 V.Arand.S.2 (`switch.int_cab_esq_s_02_l2`) | `voice_s02_sync_arand_s_2` |
| int.cab.dir.s.02 Cab.S.2 | `switch.int_cab_dir_s_02_l4` | int.s.02 V.Cab.S.2 (`switch.int_s_02_l3`)<br>int.cab.esq.s.02 V.Cab.S.2 (`switch.int_cab_esq_s_02_l4`) | `voice_s02_sync_cab_s_2` |
| int.cab.dir.s.02 Cort.S.2 | `switch.int_cab_dir_s_02_l3` | int.s.02 V.Cort.S.2 (`switch.int_s_02_l4`)<br>int.cab.esq.s.02 V.Cort.S.2 (`switch.int_cab_esq_s_02_l3`) | `voice_s02_sync_cort_s_2` |
| int.s.02 L.S.2 | `switch.int_s_02_l2` | int.cab.esq.s.02 V.L.S.2 (`switch.int_cab_esq_s_02_l1`)<br>int.cab.dir.s.02 V.L.S.2 (`switch.int_cab_dir_s_02_l2`) | `voice_s02_sync_l_s_2` |

## Suite 04

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.cab.s04 Arand.S.04 | `switch.int_cab_s04_l2` | int.s.04 V.Arand.04 (`switch.int_s_04_l1`) | `voice_s04_sync_arand_s_04` |
| int.cab.s04 Cab.S.04 | `switch.int_cab_s04_l3` | int.s.04 V.Cab.S.04 (`switch.int_s_04_l2`) | `voice_s04_sync_cab_s_04` |
| int.cab.s04 Cort.s.04 | `switch.int_cab_s04_l1` | int.s.04 V.Cor.S.04 (`switch.int_s_04_l3`) | `voice_s04_sync_cort_s_04` |
| int.cab.s04 L.S.04 | `switch.int_cab_s04_l4` | int.s.04 V.L.S.04 (`switch.int_s_04_l4`) | `voice_s04_sync_l_s_04` |

## Suite 05

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.cab.esq.s05 Arand.S.05 | `switch.int_cab_esq_s05_center` | int.s.05 V.Arand.S.05 (`switch.int_s_05_center`)<br>int.cab.dir.s.05 V.Arand.S.05 (`switch.int_cab_dir_s_05_center`) | `voice_s05_sync_arand_s_05` |
| int.cab.esq.s05 Cort.S.05 | `switch.int_cab_esq_s05_left` | int.s.05 V.Cort.S.05 (`switch.int_s_05_right`)<br>int.cab.dir.s.05 V.Cort.S.05 (`switch.int_cab_dir_s_05_right`) | `voice_s05_sync_cort_s_05` |
| int.s.05 L.S.05 | `switch.int_s_05_left` | int.cab.esq.s05 V.L.S.05 (`switch.int_cab_esq_s05_right`)<br>int.cab.dir.s.05 V.L.S.05 (`switch.int_cab_dir_s_05_left`) | `voice_s05_sync_l_s_05` |

## Suite 06

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.cab.dir.s.06 Cab.S.06 | `switch.int_cab_dir_s_06_l1` | int.s.06 V.Cab.S.06 (`switch.int_s_06_l2`) | `voice_s06_sync_cab_s_06` |
| int.cab.esq.s.06 Cort.S.06 | `switch.int_cab_esq_s_06_l3` | int.s.06 V.Cort.S.06 (`switch.int_s_06_l1`)<br>int.cab.dir.s.06 V.Cort.S.06 (`switch.int_cab_dir_s_06_l3`) | `voice_s06_sync_cort_s_06` |
| int.s.06 L.S.06 | `switch.int_s_06_l3` | int.cab.esq.s.06 V.L.S.06 (`switch.int_cab_esq_s_06_l2`)<br>int.cab.dir.s.06 V.L.S.06 (`switch.int_cab_dir_s_06_l4`) | `voice_s06_sync_l_s_06` |
| int.cab.esq.s.06 Ld.Roup.S.06 | `switch.int_cab_esq_s_06_l1` | int.s.06 V.Ld.Roup.S.06 (`switch.int_s_06_l4`) | `voice_s06_sync_ld_roup_s_06` |

## Suite Master

| Principal | Entidade | Paralelas (V.) | Automação |
|---|---|---|---|
| int.cab.esq.s.m Cort.Closet. | `switch.int_cab_esq_s_m_l4` | int.s.m V.Cort.Closet (`switch.int_s_m_l3`)<br>int.clos.s.mm V.Cort.Closet (`switch.int_clos_s_mm_l3`) | `voice_sm_sync_cort_closet` |
| int.cab.esq.s.m L.Closet | `switch.int_cab_esq_s_m_l2` | int.s.m V.L.Closet (`switch.int_s_m_l2`)<br>int.clos.s.mm V.L.Closet (`switch.int_clos_s_mm_l4`) | `voice_sm_sync_l_closet` |
| int.cab.esq.s.m L.S.M. | `switch.int_cab_esq_s_m_l3` | int.cab.dir.s.m V.L.S.M (`switch.int_cab_dir_s_m_l1`) | `voice_sm_sync_l_s_m` |
| int.clos.s.mm Ld.Closet | `switch.int_clos_s_mm_l2` | int.s.m V.Ld.Closet (`switch.int_s_m_l1`) | `voice_sm_sync_ld_closet` |
| int.s.m Ld.Roup.Closet. | `switch.int_s_m_l4` | int.clos.s.mm V.Ld.Roup.Closet (`switch.int_clos_s_mm_l1`) | `voice_sm_sync_ld_roup_closet` |
| int.cab.esq.s.m Pend.S.M.(Ausente) | `switch.int_cab_esq_s_m_l1` | int.cab.dir.s.m V.Pend.S.M (`switch.int_cab_dir_s_m_l2`) | `voice_sm_sync_pend_s_m` |

## Principais sem paralela (sem automação)

- Suíte 06: Arand.S.06, Pend.S.06, L.Banh.06, Box.Banh.06
- Suíte 02: Banh.2 (L.Banh.2, Esp.Banh.2, Box.Banh.2)
- Suíte Master: Cort.S.M., Arand.S.M.(pendência)
- Lavabo: L.Lavab., Arand.Lavab.
- Louçaria: L.Loucar., Ld.Loucar.
- Área de Serviço: L.Banh.Serv.

## Pendências

- Suíte Master: int.banh.m L1–L4 sem nome. Pend.S.M.(Ausente) e Arand.S.M.(pendência) estão fora da tela até confirmação.
- Lavabo e Suíte 02: sem área no HA.
- Corredor: int.03.corr.01 L1 sem nome. A paralela "V.L.corr.2" está com c minúsculo.
