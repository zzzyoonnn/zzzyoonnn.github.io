---
layout: post
title: "통신 과정에서 신뢰는 어떻게 형성될까? 🤔"
subtitle: "RBAC, ABAC, ReBAC부터 글로벌 기업의 권한 관리 아키텍처까지"
date: 2026-12-16
permalink: /posts/2026/11/security/authorization-models
background: '/img/backgrounds/security/trust-in-communication.webp'
categories: security

tags:
    - security
    - Authentication
    - RBAC
    - ABAC
    - ReBAC
---

### 목차

1. 들어가며
2. 결제 시스템에서 신뢰가 중요한 이유
   - 결제 산업의 보안 표준: PCI DSS
3. 통신 과정에서 신뢰를 확보하는 기술
   - 안전한 통신을 위한 TLS
   - 신원을 증명하는 키와 인증서
   - 신뢰 체계의 형성: PKI
   - 신뢰 관계의 관리: KeyStore와 TrustStore
   - 결제 기관 간 상호 인증: mTLS
4. 실제 기업들은 통신 과정에서 어떻게 신뢰를 확보할까?
   - Visa | 상호 인증 및 거래 데이터 보호
   - Stripe | 인증서 변경에 따른 결제 연동 장애 예방
   - Meta | 대규모 서비스 간 신뢰 체계 구축
   - Netflix | 인증서 관리의 중앙화 및 자동화
   - 기업별 통신 신뢰 확보 전략 비교
5. 마무리

---

## 1. 들어가며

결제 시스템에서는 가맹점, PG사, 카드사, 결제 네트워크, 금융기관 등 다양한 주체가 네트워크를 통해 거래 정보를 주고받습니다.

서로 다른 기관이 연결되어 실제 금전과 관련된 거래를 처리하는 만큼 통신 상대방이 신뢰할 수 있는 대상인지 확인하는 과정도 중요합니다.

- 통신 상대방이 실제로 우리가 연결하려는 금융기관임을 어떻게 확인할 수 있을까요?
- 거래 정보가 전송 과정에서 노출되거나 변조되는 것을 어떻게 방지할 수 있을까요?
- 한 번 구축한 기관 간 신뢰 관계를 어떻게 지속적으로 유지할 수 있을까요?

이번 글에서는 **결제 시스템에서 통신의 신뢰가 중요한 이유와 이를 뒷받침하는 기술, 그리고 실제 기업들이 신뢰 관계를 구축하고 관리하는 방법**에 대해 살펴보고자 합니다.

---

## 2. 결제 시스템에서 신뢰가 중요한 이유

![How-payment-processing-works](/img/posts/security/trust-in-communication/How-payment-processing-works.webp)

하나의 카드 결제가 이루어지기까지 여러 독립적인 시스템이 거래 요청과 응답을 주고받습니다. 이 과정에서 카드번호, 결제 금액, 거래 식별자, 승인 결과 등 민감하고 중요한 정보가 전달됩니다.

결제 시스템은 실제 금전의 이동과 연결되기 때문에 정보의 노출이나 변조, 통신 상대방의 위장은 금전적 피해뿐만 아니라 서비스 전체의 신뢰도 저하로 이어질 수 있습니다.

예를 들어 다음과 같은 문제가 발생할 수 있습니다.

- 정상적인 금융기관으로 위장한 시스템이 결제 정보를 요청하는 경우
- 전송 과정에서 결제 금액이나 거래 정보가 변조되는 경우
- 네트워크 통신 과정에서 카드 정보와 개인정보가 유출되는 경우
- 인증서 만료로 기관 간 통신이 중단되는 경우

따라서 결제 시스템에서는 다음과 같은 보안 요소를 고려해야 합니다.

| 보안 요소 | 목적 | 발생 가능한 위험 |
|---|---|---|
| 기밀성(Confidentiality) | 민감한 거래 정보 보호 | 카드 정보 및 개인정보 유출 |
| 무결성(Integrity) | 데이터 변조 방지 및 탐지 | 결제 금액 및 거래 정보 변조 |
| 인증(Authentication) | 통신 상대방의 신원 확인 | 금융기관 또는 가맹점 위장 |
| 가용성(Availability) | 안정적인 결제 서비스 제공 | 인증서 만료로 인한 통신 장애 |

결국 결제 시스템에서 신뢰할 수 있는 통신 환경을 구축하기 위해서는 **누구와 통신하고 있는지 확인하고, 주고받는 데이터를 보호하며, 이러한 신뢰 관계를 안정적으로 유지할 수 있어야 합니다.**

### 결제 산업의 보안 표준: PCI DSS

**PCI DSS(Payment Card Industry Data Security Standard)**는 결제 카드 정보를 보호하기 위해 마련된 국제 결제 카드 산업의 데이터 보안 표준입니다.

PCI DSS의 요구사항 4.2.1에서는 공개 네트워크를 통해 카드번호(PAN)를 전송할 때 다음과 같은 보안 요구사항을 충족하도록 규정하고 있습니다.

- 강력한 암호화 기술과 안전한 통신 프로토콜 사용
- 신뢰할 수 있는 키와 인증서만 허용
- 인증서의 유효기간 및 폐기 여부 확인

이는 결제 시스템에서 데이터 암호화뿐만 아니라 키와 인증서의 신뢰성을 확보하고 관리하는 것이 산업 차원에서 요구되는 중요한 보안 요소임을 보여줍니다.

- [Maintaining Payment Security](https://www.pcisecuritystandards.org/merchants/process/)

이처럼 결제 시스템에서 신뢰할 수 있는 통신 환경을 구축하기 위해서는 데이터의 기밀성과 무결성을 확보하고, 통신 상대방의 신원을 검증할 수 있어야 합니다.

---

## 3. 통신 과정에서 신뢰를 확보하는 기술

### 3.1. 안전한 통신을 위한 TLS

**TLS(Transport Layer Security)**는 네트워크에서 안전한 통신을 제공하기 위한 보안 프로토콜입니다. 기존 SSL의 보안 취약점을 개선한 후속 프로토콜이며, HTTPS는 HTTP 통신에 TLS를 적용한 방식입니다.

TLS는 다음과 같은 세 가지 핵심 보안 요소를 제공합니다.

- **기밀성(Confidentiality)**: 결제 정보와 같은 민감한 데이터의 노출 방지
- **무결성(Integrity)**: 전송 과정에서 발생하는 데이터 변조 탐지
- **인증(Authentication)**: 통신 상대방의 신원 검증

TLS에서는 안전하고 효율적인 통신을 위해 대칭키 암호 기술과 공개키 암호 기술을 함께 활용합니다.

| 구분 | 주요 역할 | 대표 기술 |
|---|---|---|
| 대칭키 암호 기술 | 실제 통신 데이터 암호화 및 무결성 보호 | AES-GCM, ChaCha20-Poly1305 |
| 공개키 암호 기술 | 키 합의, 신원 인증, 전자서명 | ECDHE, RSA, ECDSA |

일반적인 인증서 기반 TLS 통신에서는 핸드셰이크를 통해 통신 상대방의 신원을 확인하고 암호화에 사용할 키를 안전하게 도출한 후, 암호화된 데이터를 주고받습니다.

그렇다면 통신 상대방의 신원은 어떤 방식으로 검증할 수 있을까요?

### 3.2. 신원을 증명하는 키와 인증서

통신 상대방의 신원을 검증하기 위해 공개키, 개인키, 디지털 인증서가 활용됩니다.

| 구성 요소 | 역할 |
|---|---|
| 공개키(Public Key) | 외부에 공개하며 전자서명 검증 등에 사용 |
| 개인키(Private Key) | 소유자만 관리하며 전자서명 생성 등에 사용 |
| 디지털 인증서(Digital Certificate) | 특정 주체의 신원과 공개키를 연결하는 전자 문서 |

공개키만으로는 해당 키가 실제로 누구의 것인지 확인할 수 없습니다. 이러한 문제를 해결하기 위해 신원 정보와 공개키를 연결하는 디지털 인증서를 사용합니다.

인증서를 통해 상대방의 신원을 확인하고, 전자서명을 검증하여 상대방이 해당 인증서에 대응하는 개인키를 실제로 소유하고 있는지 확인할 수 있습니다.

하지만 상대방이 제시한 인증서 자체를 신뢰할 수 있는지는 또 다른 문제입니다.

### 3.3. 신뢰 체계의 형성: PKI

**PKI(Public Key Infrastructure, 공개키 기반 구조)**는 공개키와 디지털 인증서의 발급, 검증, 갱신, 폐기 등을 관리하는 신뢰 체계입니다.

PKI의 핵심 구성 요소인 **CA(Certificate Authority, 인증기관)**는 정해진 정책에 따라 신청자의 신원 또는 도메인 제어 권한을 검증하고 인증서를 발급합니다.

인증서를 검증하는 시스템은 상대방의 인증서부터 중간 CA 인증서를 거쳐 자신이 신뢰하는 루트 CA까지 유효한 인증 경로가 형성되는지 확인합니다. 이와 함께 대상 식별자, 유효기간 등 필요한 검증을 수행합니다.

![certificate_chain](/img/posts/security/trust-in-communication/certificate_chain.png)

인증서의 발급과 검증 과정에서 사용되는 주요 개념은 다음과 같습니다.

- **CSR(Certificate Signing Request)**: 공개키와 신원 정보를 포함하는 인증서 발급 요청서
- **Certificate Chain**: 최종 인증서부터 신뢰할 수 있는 CA까지 이어지는 계층적 신뢰 구조
- **Self-signed Certificate**: 인증서 소유자가 자신의 개인키로 직접 서명한 인증서

자체 서명 인증서도 상대방이 해당 인증서를 명시적으로 신뢰하도록 설정하면 사용할 수 있습니다. 루트 CA 인증서 역시 일반적으로 자체 서명 방식으로 생성되지만, 사전에 신뢰의 기준점으로 등록되어 있기 때문에 신뢰할 수 있습니다.

즉, **인증서의 신뢰성은 암호 기술뿐만 아니라 사전에 정의된 신뢰 관계를 기반으로 형성됩니다.**

### 3.4. 신뢰 관계의 관리: KeyStore와 TrustStore

통신 과정에서 자신의 신원을 증명하는 것과 상대방의 신원을 검증하는 것은 서로 다른 역할입니다.

Java에서는 이를 위해 KeyStore와 TrustStore를 활용합니다.

![keystore_truststore_comparison](/img/posts/security/trust-in-communication/keystore_truststore_comparison.png)

KeyStore와 TrustStore는 서로 다른 파일 형식을 의미하는 것이 아니라 키와 인증서를 관리하는 목적에 따른 논리적인 구분입니다.

이를 통해 결제 기관은 자신의 신원을 증명하고, 사전에 정의된 신뢰 관계를 기반으로 상대 기관의 신원을 검증할 수 있습니다.

### 3.5. 결제 기관 간 상호 인증: mTLS

일반적인 HTTPS 통신에서는 클라이언트가 서버의 인증서를 검증합니다.

하지만 결제 기관 간 통신에서는 클라이언트뿐만 아니라 서버 역시 요청을 보낸 시스템이 신뢰할 수 있는 대상인지 확인해야 할 수 있습니다.

이를 위해 활용할 수 있는 기술이 **mTLS(Mutual TLS, 상호 TLS)**입니다.

![one_way_vs_mutual_tls](/img/posts/security/trust-in-communication/one_way_vs_mutual_tls.png)

| 구분 | 단방향 TLS | 상호 TLS(mTLS) |
|---|---|---|
| 인증 대상 | 서버 | 클라이언트와 서버 |
| 서버 KeyStore | 필요 | 필요 |
| 서버 TrustStore | 클라이언트 인증용으로 불필요 | 필요 |
| 클라이언트 KeyStore | 불필요 | 필요 |
| 클라이언트 TrustStore | 필요 | 필요 |
| 데이터 암호화 방향 | 양방향 | 양방향 |
| 주요 활용 | 일반적인 HTTPS | 금융기관 간 API, 서비스 간 통신 |

두 방식의 차이는 암호화 방향이 아닌 **신원 인증의 방향**에 있습니다.

mTLS에서는 클라이언트와 서버가 각자의 인증서와 개인키를 통해 신원을 증명하고 서로의 인증서를 검증합니다.

이를 통해 결제 기관 간 통신에서 상대방의 위장 위험을 줄이고, 인증된 시스템과 통신할 수 있는 기반을 마련할 수 있습니다. 다만 거래 요청에 대한 권한 검증과 비즈니스 로직의 유효성 검증은 별도로 수행해야 합니다.

---

## 4. 실제 기업들은 통신 과정에서 어떻게 신뢰를 확보할까?

지금까지 안전한 통신을 위한 암호화 기술과 키, 인증서의 역할을 살펴보았습니다.

그렇다면 실제 기업들은 이러한 기술을 어떻게 활용하여 통신 상대방을 검증하고 신뢰 관계를 유지하고 있을까요?

### 4.1. Visa | 상호 인증 및 거래 데이터 보호

글로벌 결제 네트워크인 Visa는 금융기관과의 안전한 API 통신을 위해 인증서 기반의 상호 TLS(mTLS)를 활용하고 있습니다.

대표적으로 VisaNet Connect - Acceptance API에서는 다음과 같은 보안 기술을 적용하고 있습니다.

- **mTLS(Mutual TLS)**: 클라이언트와 서버가 서로의 인증서를 검증하여 통신 상대방의 신원을 확인합니다.
- **MLE(Message Level Encryption)**: 전송 구간 암호화와 별도로 카드번호(PAN) 등 메시지에 포함된 민감한 정보를 암호화합니다.

또한 Visa는 공식 개발자 문서를 통해 CSR 생성, 인증서 발급, KeyStore 및 TrustStore 설정 방법을 안내하고 있습니다.

Visa의 사례에서 주목할 점은 통신 상대방의 신원을 확인하는 것과 실제 거래 데이터를 보호하는 것을 서로 다른 보안 계층에서 수행한다는 것입니다.

**신뢰할 수 있는 기관과 통신하고 있는지 검증하는 동시에 민감한 결제 정보를 여러 보안 계층을 통해 보호하는 방식입니다.**

#### 참고 자료

- [Authentication method for VisaNet Connect - Acceptance](https://developer.visa.com/docs/visanet-connect-acceptance/docs-authentication)
- [Two-Way SSL](https://developer.visa.com/docs/authentication-methods/two-way-ssl)

### 4.2. Stripe | 인증서 변경에 따른 결제 연동 장애 예방

신뢰할 수 있는 통신 환경을 구축했다면 다음으로 고려해야 할 것은 신뢰 관계를 어떻게 지속적으로 유지할 것인가입니다.

글로벌 결제 플랫폼인 Stripe는 **TLS 인증서와 인증서 체인이 변경되는 과정에서 발생할 수 있는 API 연동 장애를 예방하기 위한 가이드를 제공**하고 있습니다.

특정 인증서만 신뢰하도록 고정하는 인증서 고정(Certificate Pinning) 방식은 인증서 갱신이나 인증서 체인 변경 시 통신 장애를 유발할 수 있습니다.

이에 Stripe는 다음과 같은 관리 방식을 권장하고 있습니다.

- 불필요한 인증서 고정 지양
- 운영체제 또는 언어 런타임의 표준 TrustStore 활용
- 신뢰 저장소를 최신 상태로 유지
- 인증서 고정이 반드시 필요한 경우 지정된 루트 인증서만 고정

결제 API의 경우 인증서 검증 실패로 통신이 중단되면 실제 결제 서비스에도 영향을 미칠 수 있습니다.

Stripe의 사례는 **신뢰 관계를 구축하는 것만큼 변화하는 인증서 환경에 대응하고 서비스의 연속성을 확보하는 것도 중요하다**는 점을 보여줍니다.

#### 참고 자료

- [Avoiding disruption from ongoing TLS certificate changes](https://support.stripe.com/questions/avoiding-disruption-from-ongoing-tls-certificate-changes?locale=en-GB)

### 4.3. Meta | 대규모 서비스 간 신뢰 체계 구축

기업의 서비스 규모가 커질수록 외부 기관뿐만 아니라 내부 서비스 간의 신뢰 관계를 관리하는 것 역시 중요해집니다.

Meta는 대규모 마이크로서비스 환경에서 내부 서비스 간 통신을 보호하기 위해 기존 Kerberos 기반 암호화 인프라를 TLS 기반의 인프라로 전환했습니다.

이 과정에서 다음과 같은 기술을 활용했습니다.

- 내부 인증기관(Internal CA) 구축
- CSR을 통한 X.509 인증서 발급
- mTLS 기반 서비스 간 상호 인증
- 짧은 유효기간의 인증서와 자동 갱신 체계 적용
- 자체 TLS 1.3 라이브러리인 Fizz 도입

특히 호스트별로 고유한 인증서를 발급하여 개별적으로 감사하고 폐기할 수 있도록 설계했으며, 인증서 갱신 과정도 자동화했습니다.

내부 네트워크에 속한다는 사실만으로 시스템을 신뢰하는 것이 아니라, **각 시스템이 검증 가능한 신원을 갖도록 하고 이를 체계적으로 관리하도록 했습니다.**

#### 참고 자료

- [Building Facebook’s service encryption infrastructure](https://engineering.fb.com/2019/05/29/security/service-encryption/)

### 4.4. Netflix | 인증서 관리의 중앙화 및 자동화

Netflix는 **서비스 규모가 증가하면서 복잡해지는 인증서 발급 및 관리 문제를 해결**하기 위해 X.509 인증서 관리 프레임워크인 Lemur를 개발하고 공개했습니다.

Lemur는 다음과 같은 기능을 제공합니다.

- 인증서 발급 및 배포 자동화
- 다양한 환경에 존재하는 인증서 탐색 및 목록화
- 개인키와 같은 민감 정보의 안전한 저장
- 인증서 관리의 중앙화 및 키 접근 이력 감사

이를 통해 개발자가 직접 개인키를 취급해야 하는 상황을 줄이고, 조직 전체의 인증서 관리 현황을 파악할 수 있도록 했습니다.

이 사례는 서비스 규모가 커질수록 **인증서 관리를 개별 시스템의 설정이 아닌 조직 차원의 운영 체계로 접근해야 한다**는 점을 보여줍니다.

#### 참고 자료

- [Introducing Lemur](https://netflixtechblog.com/introducing-lemur-ceae8830f621)

### 4.5. 기업별 통신 신뢰 확보 전략 비교

기업마다 시스템의 특성과 해결해야 하는 문제는 다르지만, 공통적으로 통신 구간을 암호화하는 데 그치지 않고 신원을 검증하며 구축된 신뢰 관계를 지속적으로 유지하기 위한 체계를 마련하고 있습니다.

| 기업 | 주요 과제 | 적용 기술 및 전략 | 목적 |
|---|---|---|---|
| Visa | 통신 상대방 검증 및 결제 정보 보호 | mTLS, MLE | 신원 검증 및 다계층 데이터 보호 |
| Stripe | 인증서 변경에 따른 연동 장애 예방 | TrustStore 관리, 인증서 고정 최소화 | 신뢰 관계 유지 및 서비스 연속성 확보 |
| Meta | 대규모 내부 서비스 간 신뢰 구축 | Internal CA, CSR, mTLS, TLS 1.3 | 서비스 간 안전하고 안정적인 통신 |
| Netflix | 인증서 관리 복잡성 증가 | Lemur, 인증서 관리 자동화 | 운영 효율성 및 보안 가시성 향상 |

---

## 5. 마무리

이번 글에서는 결제 시스템에서 안전한 통신이 이루어지고 신뢰 관계가 형성되는 과정을 살펴보았습니다.

또한 Visa, Stripe, Meta, Netflix의 사례를 통해 기업들이 단순히 통신 구간을 암호화하는 데 그치지 않고, 상호 인증과 인증서 관리 자동화 등을 통해 신뢰 관계를 지속적으로 유지하고 있다는 것을 알 수 있었습니다.

결국 **결제 시스템에서 통신의 신뢰를 확보한다는 것은 통신 상대방을 검증하고 구축된 신뢰 관계를 안정적으로 유지하는 과정**이라고 생각합니다.

신뢰할 수 있는 통신 환경을 구축하는 것은 일회성 보안 설정이 아니라 지속적인 검증과 관리의 과정입니다.


### 참고

[Gemini](https://gemini.google.com/)<br>
[ChatGPT](https://chatgpt.com/)<br>
[Claude.ai](https://claude.ai/)<br>
[Payment processing explained: What it is and how it works](https://stripe.com/resources/more/payment-processing-explained)<br>
[Maintaining Payment Security](https://www.pcisecuritystandards.org/merchants/process/)<br>
[Authentication method for VisaNet Connect - Acceptance](https://developer.visa.com/docs/visanet-connect-acceptance/docs-authentication)<br>
[Two-Way SSL](https://developer.visa.com/docs/authentication-methods/two-way-ssl)<br>
[Avoiding disruption from ongoing TLS certificate changes](https://support.stripe.com/questions/avoiding-disruption-from-ongoing-tls-certificate-changes?locale=en-GB)<br>
[Building Facebook’s service encryption infrastructure](https://engineering.fb.com/2019/05/29/security/service-encryption/)<br>
[Introducing Lemur](https://netflixtechblog.com/introducing-lemur-ceae8830f621)