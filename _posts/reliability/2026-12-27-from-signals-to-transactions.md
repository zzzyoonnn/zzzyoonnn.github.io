---
layout: post
title: "시스템의 신뢰를 어떻게 확인할 수 있을까? 🤔"
subtitle: "5G 통신 품질부터 글로벌 금융기업의 시스템 신뢰성 확보 전략까지"
date: 2026-12-27
permalink: /posts/2026/12/reliability/from-signals-to-transactions
background: '/img/backgrounds/reliability/from-signals-to-transactions.jpeg'
categories: reliability

tags:
    - reliability
    - Payments
    - Fintech
    - 5G
    - Observability
    - Monitoring
    - SRE
---

### 목차

1. 들어가며 
2. 5G 통신 시스템과 신뢰성 
   - 5G와 신뢰성
   - 5G 통신 품질을 판단하는 지표 
3. 신호에서 패킷으로
  - 오실로스코프로 살펴본 파형 
  - Wireshark로 따라간 통신 흐름 
  - 오실로스코프와 Wireshark의 차이 
4. 시스템의 상태를 나타내는 지표 
5. 이상 징후를 발견하고 원인을 좁혀 가는 과정 
   - 모니터링(Monitoring)
   - 관측 가능성(Observability)
   - Monitoring과 Observability의 차이 
6. 글로벌 금융기업은 어떻게 시스템의 신뢰성을 확보할까? 
   - PayPal - 네트워크 경로 최적화를 통한 결제 서비스의 가용성 향상 
   - Monzo - 서비스 간 통신 병목을 찾아 응답 지연 개선 
   - Stripe - 거래 유형별 이상 탐지를 통한 결제 실패 조기 발견 
   - Adyen - 결제 장애 대응과 인프라 복원력 강화 
   - 기업별 신뢰성 확보 전략 비교 
7. 마무리

---

## 1. 들어가며

대학교 4학년 1학기를 마친 여름, 첫 직장에서 인턴으로 일하며 5G 통신 장비의 기능과 성능을 검증했습니다. 테스트 환경을 구성하고 주파수를 설정한 뒤, 오실로스코프로 신호의 파형을 살펴보거나 Wireshark로 장비가 주고받는 패킷을 분석했습니다.

당시 제게 익숙한 질문은 ‘장비가 요구사항대로 동작하는가?’였습니다. 금융 시스템을 개발하는 지금은 그 질문을 조금 다르게 던져 봅니다. ‘사용자가 요청한 거래가 누락이나 중복 없이 정확하게 처리됐는가?’

두 질문에는 **신뢰성(Reliability)** 이라는 공통점이 있습니다. 통신에서는 보낸 데이터가 수신자에게 온전히 전달되어야 하고, 금융에서는 사용자가 요청한 거래가 실제 처리 결과에 정확히 반영되어야 합니다.

> 그렇다면 시스템이 제 역할을 꾸준히 해내고 있다는 사실을 무엇으로 확인할 수 있을까요?

이 글에서는 5G 통신 장비를 검증하며 접했던 신호와 패킷에서 출발해, 글로벌 금융기업들이 서비스의 이상 징후를 어떻게 발견하고 대응하는지 살펴보겠습니다.

## 2. 5G 통신 시스템과 신뢰성

### 5G와 신뢰성

5G의 대표적인 세 가지 서비스 유형은 저마다 중요하게 여기는 성능 기준이 다릅니다.

| 구분 | 의미 | 핵심 요구사항 |
| --- | --- | --- |
| eMBB | Enhanced Mobile Broadband | 대용량 데이터를 빠르게 전송하는 초고속 통신 |
| mMTC | Massive Machine Type Communications | 많은 기기를 동시에 연결하는 대규모 사물 통신 |
| URLLC | Ultra-Reliable and Low-Latency Communications | 높은 전송 성공률과 짧은 지연을 함께 요구하는 초고신뢰·저지연 통신 |

특히 URLLC는 다음과 같은 특징을 가집니다.

- 초저지연(Ultra-Low Latency): 데이터가 송신자에서 수신자까지 도달하는 시간이 1ms 이하
- 초고신뢰성(Ultra-High Reliability): 99.999% 이상의 패킷 전송 성공률
- 결정적 통신(Deterministic Communication): 예측 가능한 일정한 지연 시간 보장


**초고신뢰성과 초저지연을 요구하는 통신 시스템에서는 이러한 요구사항이 충족되고 있다는 것을 어떻게 확인할 수 있을까요?**

### 5G 통신 품질을 판단하는 지표

단말기가 강한 신호를 수신하더라도 주변 간섭이 심하면 데이터를 제대로 수신하기 어려울 수 있습니다.

그래서 무선 통신 품질을 평가할 때는 신호의 세기와 주변 환경, 실제 전송 결과를 함께 살펴봅니다.

| 지표 | 의미 | 확인할 수 있는 내용 |
| --- | --- | --- |
| RSRP | 기준 신호 수신 전력 | 측정 대상인 기준 신호가 얼마나 강한가? |
| RSSI | 수신 신호 강도 지표 | 측정 대역에서 간섭과 잡음을 포함한 전체 수신 전력은 얼마인가? |
| RSRQ | 기준 신호 수신 품질 | 전체 수신 전력에 비해 기준 신호의 품질은 어떠한가? |
| SINR | 신호 대 간섭·잡음비 | 원하는 신호가 간섭과 잡음에 비해 얼마나 강한가? |
| BLER | 블록 오류율 | 수신한 데이터 블록 중 오류가 발생한 비율은 얼마인가? |
| Latency | 지연 시간 | 측정 구간에서 데이터를 전달하는 데 얼마나 걸리는가? |
| Throughput | 처리량 | 단위 시간에 실제로 얼마나 많은 데이터를 전달했는가? |

RSRP와 RSSI의 차이는 RSRQ 계산식에서 더 분명하게 드러납니다. 5G NR의 동기 신호를 기준으로 한 3GPP TS 38.215의 SS-RSRQ 정의를 보면 다음과 같습니다.

`SS-RSRQ = (N × SS-RSRP) / NR carrier RSSI`

여기서 N은 RSSI를 측정한 대역에 포함된 자원 블록(Resource Block)의 수입니다. 식에 들어가는 전력은 선형 단위로 계산합니다. 같은 대역에서 기준 신호의 세기가 일정하더라도 간섭이나 잡음이 커지면 분모인 RSSI가 증가해 SS-RSRQ는 낮아집니다.

#### 신호가 강하면 통신 품질도 좋을까?

두 환경에서 다음과 같은 측정 결과를 얻었다고 가정해 보겠습니다. 이해를 돕기 위한 가상 데이터입니다.

| 측정 지표 | 환경 A | 환경 B |
| --- | --- | --- |
| RSRP | -75 dBm | -85 dBm |
| SINR | 3 dB | 25 dB |
| BLER | 15% | 1% |
| Throughput | 80 Mbps | 350 Mbps |

RSRP만 보면 환경 A의 신호가 더 강합니다. 그런데 환경 B에서는 간섭과 잡음에 비해 원하는 신호가 더 뚜렷하고, 블록 오류율은 더 낮으며, 실제 처리량도 더 높습니다.

신호가 얼마나 강한지와 데이터가 얼마나 잘 전달되는지는 서로 다른 질문입니다. 두 번째 질문에 답하려면 실제 전송 결과까지 확인해야 합니다.

## 3. 신호에서 패킷으로

### 오실로스코프와 Wireshark의 차이

| 구분 | Oscilloscope | Wireshark |
| --- | --- | --- |
| 관측 대상 | Signal | Packet |
| 관측 데이터 | 시간에 따른 전기 신호의 변화 | 장비 간 패킷의 흐름, 네트워크 송수신 데이터 |
| 이상 징후 | 순간적인 전압 변화, 파형 왜곡 | 재전송, 응답 지연, 패킷 순서 이상 |
| 분석 목적 | 물리적 신호 이상 확인 | 통신 흐름 및 오류 원인 분석 |
| 확인할 질문 | 파형이 예상과 달라진 시점은 언제인가? | 어느 요청부터 응답이 늦어졌는가? |

## 4. 시스템의 상태를 나타내는 지표

세 가지 지표는 시스템의 성능과 신뢰성을 서로 다른 관점에서 평가합니다.

| 지표 | 핵심 질문 | 평가 관점 |
| --- | --- | --- |
| Latency | 얼마나 빠르게 응답하는가? | 응답 속도 |
| Throughput | 얼마나 많은 요청을 처리할 수 있는가? | 처리 능력 |
| Error Rate | 얼마나 안정적으로 처리하는가? | 신뢰성 |

통신 품질과 금융 서비스의 상태를 살펴볼 때 공통으로 던질 수 있는 질문이 세 가지 있습니다.

한 건에 얼마나 걸리는지, 같은 시간에 얼마나 많이 처리하는지, 그중 얼마나 자주 오류가 발생하는지입니다.

| 지표 | 핵심 개념 | 통신 시스템 | 금융 시스템 |
| --- | --- | --- | --- |
| 지연 시간(Latency) | 정해진 구간을 통과하거나 요청을 처리하는 데 걸린 시간 | 패킷 왕복 시간(ms) | 결제 승인 요청부터 응답까지 걸린 시간(ms) |
| 처리량(Throughput) | 단위 시간에 실제로 처리한 작업의 양 | 초당 전송한 비트 수(bps) | 초당 처리한 거래 건수(TPS) |
| 오류율(Error Rate) | 전체 시도 중 오류로 분류한 건의 비율 | 블록 오류율(%) | 승인 요청 중 기술적 오류가 발생한 비율(%) |

## 5. 이상 징후를 발견하고 원인을 좁혀 가는 과정

평소 99% 수준이던 결제 성공률이 90%로 떨어졌다고 가정해 보겠습니다.

담당자가 가장 먼저 확인하고 싶은 것은 언제부터, 어떤 결제에서, 무슨 일이 일어났는지일 겁니다. 이 상황을 예로 들어 모니터링과 관측 가능성이 어떻게 맞물리는지 살펴보겠습니다.

### 모니터링(Monitoring)

모니터링은 시스템의 상태를 지속적으로 살피고 이상 징후를 발견하는 활동입니다.

결제 성공률의 변화를 감지하는 과정은 다음과 같이 구성할 수 있습니다.

- 수집 — 일정한 간격으로 전체 결제 시도 건수와 성공 건수를 집계합니다.
- 시각화 — Grafana 대시보드에서 성공률과 거래량의 변화를 함께 확인합니다.
- 알림 — 충분한 거래가 발생한 상황에서 성공률 하락이 일정 기간 지속되면 담당자에게 알립니다.

결제 성공률이 하락했을 때 함께 살펴볼 지표는 여러 계층에 걸쳐 있습니다.

| 관측 대상 | 주요 지표 |
| --- | --- |
| 인프라 | CPU·메모리 사용률, 디스크 여유 공간 |
| 네트워크 | 왕복 시간, 패킷 손실률, 처리량 |
| 애플리케이션 | 초당 거래 처리 건수, 응답 시간, 오류율 |
| 데이터베이스 | 느린 쿼리 수, 잠금 대기 시간, 커넥션 풀 사용률 |
| 금융 업무 | 결제 성공률, 승인 결과 미확인 건수, 정산 불일치 건수 |

### 관측 가능성(Observability)

관측 가능성은 시스템이 내보내는 데이터를 통해 내부에서 어떤 일이 일어났는지 파악할 수 있는 정도를 뜻합니다. 앞서 받은 알림을 바탕으로 원인을 조사할 때는 다음 세 가지 데이터가 유용합니다.

| 데이터 | 역할 | 결제 성공률 하락을 조사하며 발견한 단서 예시 |
| --- | --- | --- |
| 메트릭(Metrics) | 수치의 변화와 영향 범위를 파악합니다. | 특정 시간대에 한 카드사의 결제 성공률이 크게 하락했습니다. |
| 로그(Logs) | 개별 요청에서 발생한 사건을 확인합니다. | 해당 카드사에 보낸 승인 요청에서 시간 초과가 반복됐습니다. |
| 트레이스(Traces) | 요청이 거친 서비스와 구간별 소요 시간을 추적합니다. | 전체 처리 시간 중 외부 승인 응답을 기다린 시간이 크게 늘었습니다. |

여기까지 확인하면 지연이 집중된 구간을 좁힐 수 있습니다. 다만 이 정보만으로 카드사 내부에 장애가 발생했다고 단정하기는 어렵습니다. 우리 시스템의 연결 대기 시간과 네트워크 상태, 카드사 측 처리 기록을 추가로 확인해야 합니다.

### Monitoring과 Observability의 차이

| 구분 | Monitoring | Observability |
| --- | --- | --- |
| 개념 | 시스템 상태를 감시하는 활동 | 시스템 내부 상태를 이해할 수 있는 능력 |
| 주요 목적 | 이상 징후 감지 | 이상 현상에 대한 이해와 원인 분석 |
| 핵심 질문 | 무엇이 발생했는가? | 왜 발생했는가? |
| 접근 방식 | 사전에 정의한 지표와 탐지 조건 중심 | 다양한 관측 데이터를 활용한 탐색적 분석 |
| 주요 구성 | Collection, Visualization, Alerting | Metrics, Logs, Traces |
| 활용 예시 | 결제 성공률 하락 감지 | 특정 금융기관의 응답 지연 원인 분석 |

Monitoring과 Observability는 상호 보완적인 관계에 있습니다.

Monitoring을 통해 시스템의 이상 징후를 조기에 발견하고, Observability를 통해 시스템의 내부 상태와 장애 원인을 파악함으로써 보다 신속하게 대응할 수 있습니다.

결국 두 개념이 지향하는 공통된 목표는 시스템의 신뢰성(Reliability)을 확보하고 유지하는 것입니다.

## 5. 글로벌 금융기업은 어떻게 시스템의 신뢰성을 확보할까?

금융 시스템에서는 네트워크 지연, 서비스 간 통신 오류, 외부 결제기관의 장애 등 다양한 요인이 서비스의 신뢰성에 영향을 미칠 수 있습니다.

글로벌 금융기업들은 이러한 문제를 어떻게 발견하고 대응하며, 시스템의 신뢰성을 확보하고 있을까요?

### PayPal - 네트워크 경로 최적화를 통한 결제 서비스의 가용성 향상

사용자가 결제 화면을 여는 순간부터 네트워크 상태는 서비스 이용에 영향을 미칩니다. 같은 화면에 접속하더라도 요청이 거치는 경로에 따라 응답이 늦어지거나 연결이 간헐적으로 끊길 수 있습니다.

글로벌 결제 플랫폼 PayPal은 네트워크 인프라 기업 Fastly와 협력해 경로별 지연을 분석하고, 네트워크 상황에 따라 요청을 전달할 경로를 조정했습니다.

이 과정에서 PayPal은 다음과 같은 방법을 활용했습니다.

- Fastly의 실시간 로그를 기반으로 경로별 응답 지연을 비교하는 대시보드 구성
- 서비스 특성과 네트워크 상태를 고려해 원본 서버로 요청을 전달할 중계 거점(Shield PoP) 선택
- 전용 광회선으로 중계 거점과 PayPal 원본 서버를 직접 연결해 경유 단계 축소
- 실시간 관측 데이터를 바탕으로 트래픽 경로를 조정할 수 있도록 설정

특히 중계 거점과 원본 서버를 직접 연결하면서 두 지점 사이에서 데이터를 전달하는 사업자와 서버 수가 줄었습니다. Fastly는 이를 통해 통신 지연을 줄이고 네트워크 가용성을 높였다고 설명합니다.

**PayPal의 사례는 경로별 통신 상태를 파악하고 그에 따라 요청을 보낼 경로를 조정하는 능력이 안정적인 결제 서비스 제공에 어떻게 기여하는지 보여줍니다.**


#### 참고 자료

- [PayPal: secure payments at the edge l Fastly](https://www.fastly.com/blog/paypal-powering-secure-reliable-digital-payments-at-the-edge)

### Monzo - 서비스 간 통신 병목을 찾아 응답 지연 개선

결제 요청이 서버에 도착한 뒤에도 여러 내부 서비스를 거쳐야 한다면, 서비스 간 통신이 전체 응답 시간에 미치는 영향도 살펴봐야 합니다.

영국의 디지털 은행 Monzo에서는 앱 요청 하나를 처리하는 데 때로는 20개가 넘는 마이크로서비스가 관여했습니다. Monzo는 평상시에도 응답 시간이 긴 요청의 지연에 가장 큰 영향을 주는 요소가 서비스 간 통신을 중계하던 프록시인 Linkerd라는 사실을 확인했습니다.

이에 Monzo는 기존 프록시를 Envoy로 교체하면서 다음과 같은 방식으로 성능과 전환 과정의 안정성을 검증했습니다.

- 동일한 부하에서 Linkerd와 Envoy의 P99 응답 시간 및 CPU 사용량 비교
- Prometheus를 연동해 요청 수와 처리 시간 모니터링
- 기존 서비스의 HTTP 호출 방식을 유지하고 문제 발생 시 이전 구성으로 복구할 수 있도록 설계
- 약 두 달간 사전 검증을 거친 뒤 운영 환경에 며칠에 걸쳐 단계적으로 배포

초당 15,000건의 요청을 처리하는 비교 테스트에서 Envoy는 Linkerd보다 P99 응답 시간이 짧았고 CPU 사용량은 절반 미만이었습니다. 예를 들어 P99가 300ms라면 전체 요청의 약 99%가 300ms 안에 처리됐다는 뜻입니다.

Monzo는 운영 환경에 Envoy를 배포하는 동안 앱 요청을 처음 받는 구간에서도 응답 지연이 줄어드는 것을 확인했습니다.

**여러 서비스가 공유하는 통신 구조를 변경할 때는 개별 구성 요소의 성능 개선이 실제 사용자 요청의 응답 시간 단축으로 이어지는지 확인하는 과정이 중요합니다.**

#### 참고 자료

- [How we monitor Monzo](https://monzo.com/blog/2018/07/27/how-we-monitor-monzo)
- [We deployed Envoy Proxy to make Monzo faster](https://monzo.com/blog/2019/04/03/deploying-envoy-proxy)

### Stripe - 거래 유형별 이상 탐지를 통한 결제 실패 조기 발견

서비스의 응답 시간이 안정적이고 전체 결제 성공률이 평소와 비슷하더라도 특정 결제 수단을 이용하는 사용자는 반복적으로 결제에 실패할 수 있습니다.

Stripe는 영국의 한 카드사가 선불카드 정기 결제를 평소보다 자주 거절하는 상황을 예로 들었습니다. 해당 거래가 전체 결제에서 차지하는 비중은 작더라도 선불카드로 구독료를 받는 가맹점은 매출에 큰 영향을 받을 수 있습니다.

이에 Stripe는 공통된 조건을 가진 거래를 묶어 분석하는 슬라이스 모니터링(Slice Monitoring)을 도입했습니다.

- 카드 발급 은행, 국가, 통화, 카드 상품, 결제 방식 등을 조합해 거래 그룹 구성
- 머신러닝 모델을 활용해 개별 거래의 결제 성공 확률 추정
- 거래 구성을 반영한 시계열 분석으로 기대 수준보다 결제 성과가 낮아진 그룹 탐지
- 성과 저하가 지속돼 누적 추정 손실이 기준을 넘으면 담당 팀에 알림 전송

예를 들어 가맹점이 대규모 무료 체험 행사를 시작하면 고객 구성이 달라지면서 결제 성공률도 변할 수 있습니다. Stripe는 각 거래의 예상 성공 확률을 분석에 반영해 이러한 변동과 실제 이상 징후를 구분했습니다.

Stripe가 공개한 이상 탐지 정밀도(Precision)는 90%를 넘었습니다. 시스템이 이상으로 판단한 사례 중 실제로 결제 성과가 저하된 사례의 비율입니다.

**Stripe의 사례는 전체 성공률에 가려진 문제를 발견하려면 어떤 사용자가 어떤 조건에서 결제에 실패하는지까지 살펴봐야 한다는 점을 보여줍니다.**

#### 참고 자료

- [Using ML to detect and respond to performance degradations in slices of Stripe payments](https://stripe.com/blog/using-ml-to-detect-and-respond-to-performance-degradations-in-slices-of-stripe-payments)

### Adyen - 결제 장애 대응과 인프라 복원력 강화

장애를 발견한 뒤에는 어떤 서비스까지 영향을 받았는지 파악하고, 각 기능이 정상적으로 회복됐는지 확인해야 합니다.

2025년 4월 21일, 글로벌 결제기업 Adyen은 유럽 지역의 여러 결제 서비스에서 오류율과 응답 지연이 동시에 증가하는 것을 감지했습니다. 조사 결과 유럽 데이터센터를 대상으로 서로 다른 패턴의 분산 서비스 거부(DDoS) 공격이 세 차례 이어졌습니다.

Adyen은 영향을 받은 서비스에서 트래픽을 다른 곳으로 돌리고 공격 양상에 맞춰 필터링 규칙을 조정했습니다. 온라인·대면 결제 처리에 영향이 집중된 시간은 약 44분이었지만, 결제 링크(Pay by Link) 등 일부 기능은 사고가 종료될 때까지 영향을 받았습니다.

Adyen은 사고 이후 대응 과정을 검토하고 다음과 같이 결제 인프라의 복원력을 강화했습니다.

- 기존 DDoS 방어 사업자에 Cloudflare 등을 추가해 다중 방어 체계 구성
- 여러 네트워크 거점으로 트래픽을 분산하도록 로드밸런싱 구조 개선
- 핵심 서비스의 지역 분산 일정 단축 추진
- 병목을 조기에 발견하기 위한 자동화 테스트와 모니터링 확대
- 장애 대응 절차 정비 및 훈련 개선

Adyen의 사례에서 특히 눈여겨볼 부분은 서비스마다 장애의 영향과 회복 시점이 달랐다는 점입니다.

**결제 서비스의 신뢰성을 판단하려면 주요 거래 처리 지표가 회복된 뒤에도 사용자가 이용하는 개별 결제 기능이 정상적으로 동작하는지 확인해야 합니다.**

#### 참고 자료

- [Strengthening our platform resilience](https://www.adyen.com/knowledge-hub/strengthening-our-platform-resilience)

### 기업별 신뢰성 확보 전략 비교

| 기업 | 신뢰성을 위협하는 요인 | 주요 대응 전략 | 신뢰성 확보 영역 |
| --- | --- | --- | --- |
| PayPal | 네트워크 지연 및 복잡한 통신 경로 | 실시간 로그 분석 및 경로 최적화 | 네트워크 신뢰성 |
| Monzo | 서비스 간 통신 지연 및 장애 전파 | 모니터링 및 통신 구조 개선 | 분산 시스템 신뢰성 |
| Stripe | 특정 거래 그룹의 결제 실패 | 세부 거래 단위 이상 탐지 | 결제 처리 신뢰성 |
| Adyen | 대규모 네트워크 공격 및 트래픽 집중 | 인프라 이중화 및 트래픽 분산 | 인프라 신뢰성 및 복원력 |

각 기업이 직면한 문제와 기술적 접근 방식은 다르지만, 안정적인 금융 서비스를 제공하기 위해 시스템의 신뢰성을 지속적으로 관리한다는 공통점이 있습니다.

이러한 사례를 통해 신뢰성을 확보하기 위해 필요한 활동을 다음과 같이 정리할 수 있습니다.

- Measurement — 시스템의 상태를 객관적인 지표로 측정한다.
- Detection — 정상적인 상태에서 벗어난 이상 징후를 발견한다.
- Diagnosis — 문제가 발생한 원인과 영향 범위를 파악한다.
- Resilience — 장애 상황에서도 서비스의 연속성을 유지한다.

결국 시스템의 신뢰성은 설계 단계에서부터 운영에 이르기까지 지속적인 검증과 개선을 통해 확보해야 하는 가치입니다.

## 마무리

5G 통신장비를 검증할 때는 신호의 파형과 패킷의 흐름을 분석하며 통신 품질과 신뢰성을 확보하는 것이 중요했습니다. 금융 시스템을 개발하는 지금은 거래의 정확성과 데이터의 정합성을 유지하는 것이 중요해졌습니다.

통신 시스템에서 수신 신호가 강하다고 해서 안정적인 데이터 전송을 보장할 수는 없습니다. 마찬가지로 금융 시스템에서도 서버가 정상적으로 동작하고 HTTP 요청이 성공했다고 해서 모든 거래가 정확하게 처리되었다고 확신할 수는 없습니다.

결국 시스템의 신뢰성을 확보하기 위해서는 시스템이 기대한 대로 동작하고 있는지 지속적으로 확인하고, 이상 징후를 조기에 발견하며, 그 원인을 파악할 수 있어야 합니다.

다루는 기술과 데이터, 그리고 산업은 달라졌지만 그 과정에서 추구하는 가치는 여전히 같습니다.

**사용자가 믿고 이용할 수 있는 시스템을 만드는 것, 바로 신뢰성(Reliability)입니다.**

### 참고

[Gemini](https://gemini.google.com/)<br>
[ChatGPT](https://chatgpt.com/)<br>
[Claude.ai](https://claude.ai/)<br>
[5G Explained In 7 Minutes | What is 5G? | How 5G Works? | 5G: The Next-Gen Network](http://telecomhall.net/t/5g-explained-in-7-minutes-what-is-5g-how-5g-works-5g-the-next-gen-network/269890)<br>
[향상된 모바일 브로드밴드, 向上-, enhanced Mobile BroadBand, eMBB](https://terms.tta.or.kr/dictionary/dictionaryView.do?word_seq=105333-10)<br>
[대규모 사물 통신, 大規模事物通信, massive Machine Type Communications, mMTC](https://terms.tta.or.kr/dictionary/dictionaryView.do?subject=%EB%8C%80%EA%B7%9C%EB%AA%A8+%EC%82%AC%EB%AC%BC+%ED%86%B5%EC%8B%A0)<br>
[초고신뢰∙저지연 통신, 超高信賴低遲延通信, Ultra-Reliable and Low Latency Communications, URLLC](https://terms.tta.or.kr/dictionary/dictionaryView.do?subject=%EC%B4%88%EA%B3%A0%EC%8B%A0%EB%A2%B0%E2%88%99%EC%A0%80%EC%A7%80%EC%97%B0+%ED%86%B5%EC%8B%A0)<br>
[20. RSRQ, RSRP, SINR, RSSI](https://chujel-study.tistory.com/24)<br>
[ETSI TS 138 215 V15.7.0 (2020-07)](https://www.etsi.org/deliver/etsi_ts/138200_138299/138215/15.07.00_60/ts_138215v150700p.pdf)<br>
[오실로스코프의 기초](https://www.jays.co.kr/12_Files/Oscilloscope_study.pdf)<br>
[[패킷 분석 도구] Wireshark - 기본 사용법](https://cw-coding.tistory.com/94)<br>
[7.5. TCP Analysis](https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTCPAnalysis)<br>
[레이턴시(Latency)란?](https://rae-gi.tistory.com/106)<br>
[대기 시간(Latency) 이해하기](https://developer.mozilla.org/ko/docs/Web/Performance/Guides/Understanding_latency)<br>
[스루풋](https://ko.wikipedia.org/wiki/%EC%8A%A4%EB%A3%A8%ED%92%8B)<br>
[Error Rate Calculation](https://www.mathworks.com/help/comm/ref/errorratecalculation.html)<br>
[Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)<br>
[PayPal: secure payments at the edge | Fastly](https://www.fastly.com/blog/paypal-powering-secure-reliable-digital-payments-at-the-edge)<br>
[How we monitor Monzo](https://monzo.com/blog/2018/07/27/how-we-monitor-monzo)<br>
[We deployed Envoy Proxy to make Monzo faster](https://monzo.com/blog/2019/04/03/deploying-envoy-proxy)<br>
[Using ML to detect and respond to performance degradations in slices of Stripe payments](https://stripe.com/blog/using-ml-to-detect-and-respond-to-performance-degradations-in-slices-of-stripe-payments)<br>
[Strengthening our platform resilience](https://www.adyen.com/knowledge-hub/strengthening-our-platform-resilience)

