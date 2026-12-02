---
layout: post
title: "서비스 규모가 커질수록 권한은 어떻게 관리해야 할까?🤔"
subtitle: "거래 시점부터 글로벌 시간대까지, Java 시간 타입으로 설계하는 금융 시스템"
date: 2026-11-28
permalink: /posts/2026/11/security/authorization-models
background: '/img/backgrounds/security/authorization-models.png'
categories: security

tags:
    - security
    - Authentication
    - RBAC
    - ABAC
    - ReBAC
---

This blog is written in Korean.

English translation is available from the language menu in the top navigation bar.

### 목차

1. 들어가며
2. 인증과 인가
    - 인증(Authentication, AuthN)
    - 인가(Authorization, AuthZ)
3. 접근 제어(Access Control)
    - 접근 제어란?
    - 접근 제어가 중요한 이유
    - 최소 권한 원칙과 직무 분리
4. 권한부여 모델(Authorization Models)
    - DAC, MAC, ACL
    - RBAC(Role-Based Access Control, 역할 기반 접근 제어)
    - ABAC(Attribute-Based Access Control, 속성 기반 접근 제어)
    - ReBAC(Relationship-Based Access Control, 관계 기반 접근 제어)
    - 권한부여 모델 비교
6. 권한부여 사례
    - Slack - RBAC
    - Uber - ABAC
    - Google - ReBAC
    - Airbnb - ReBAC
    - Netflix - ReBAC + ABAC
7. 기업별 권한 관리 방식 비교
8. 서비스 규모에 따른 권한 관리의 변화
9. 마무리

## 들어가며

최근 접근 권한을 어떤 방식으로 관리해야 할지 고민하게 되었다.

단순히 일반 사용자와 관리자를 구분하는 것은 어렵지 않지만, 서비스의 규모가 커지고 사용자와 기능이 다양해질수록 권한 관리 역시 복잡해질 수밖에 없다.

정보 보안의 3대 원칙인 CIA(Confidentiality, Integrity, Availability)는 안전한 정보 시스템을 구축하기 위한 기본 요소이다.

- **기밀성(Confidentiality):** 인가된 사용자만 정보에 접근할 수 있도록 보장
- **무결성(Integrity):** 정보가 비인가된 변경이나 훼손 없이 정확하게 유지되도록 보장
- **가용성(Availability):** 인가된 사용자가 필요할 때 정보와 시스템을 이용할 수 있도록 보장

접근 제어는 비인가된 정보 접근과 변경을 방지한다는 점에서 특히 기밀성과 무결성을 보장하기 위한 핵심적인 보안 수단이다.

그렇다면 서비스의 규모와 복잡성이 증가함에 따라 접근 권한은 어떻게 관리해야 할까? 그리고 대규모 서비스를 운영하는 기업들은 이러한 문제를 어떻게 해결하고 있을까?

이번 글에서는 인증과 인가의 개념을 시작으로 접근 제어의 중요성과 주요 권한부여 모델을 살펴보고, 국내외 기업의 실제 권한 관리 시스템 구축 사례를 정리해본다.

## 인증과 인가

정보 보안에서 인증(Authentication)과 인가(Authorization)는 밀접하게 연관되어 있지만 서로 다른 개념입니다. 인증은 사용자의 신원을 확인하는 과정이며, 인가는 인증된 사용자가 어떤 리소스에 접근하고 어떤 작업을 수행할 수 있는지 판단하는 과정입니다.

| 구분 | 영문 | 의미 |
| --- | --- | --- |
| 인증 | Authentication (AuthN) | 사용자가 누구인지 확인 |
| 인가 | Authorization (AuthZ) | 사용자가 무엇을 할 수 있는지 판단 |
| 접근 제어 | Access Control | 권한 정책에 따라 실제 접근을 허용하거나 제한 |

이를 호텔 체크인 과정에 비유할 수 있습니다.

- **인증(AuthN):** 호텔 직원이 신분증을 확인하여 투숙객의 신원을 확인합니다.
- **인가(AuthZ):** 예약 정보와 멤버십 등급에 따라 객실, 라운지, 조식 서비스 등의 이용 권한을 결정합니다.
- **접근 제어(Access Control):** 발급된 카드키를 통해 허용된 객실과 시설에만 출입할 수 있도록 제어합니다.

즉, 인증에 성공했다고 해서 모든 리소스에 접근할 수 있는 것은 아닙니다. 인증과 인가는 서로 다른 역할을 수행하며, 안전한 접근 제어를 구현하기 위한 핵심 요소입니다.

### 인증(Authentication, AuthN)

인증은 사용자, 장치 또는 시스템이 주장하는 신원이 실제로 유효한지 확인하는 과정입니다. 이를 통해 신원을 위조한 주체가 시스템에 접근하는 것을 방지할 수 있습니다.

#### 주요 인증 방법

| 인증 방법 | 설명 |
| --- | --- |
| ID 및 비밀번호 | 사용자가 입력한 자격 증명을 통해 신원을 확인 |
| 다중 요소 인증(MFA) | 비밀번호, OTP, 보안 키 등 서로 다른 유형의 인증 요소를 두 가지 이상 사용 |
| 생체 인증(Biometrics) | 지문, 얼굴 등 개인의 생체적 특성을 활용하여 신원을 확인 |
| 공개 키 인증(Public Key Authentication) | 공개 키 암호화 기술을 기반으로 개인 키의 소유 여부를 검증 |
| 인증서 기반 인증(Certificate-based Authentication) | 디지털 인증서와 개인 키를 활용하여 사용자, 장치 또는 서버의 신원을 검증 |

이외에도 SSO(Single Sign-On), OIDC(OpenID Connect) 등을 활용하여 여러 서비스 간 인증을 통합하거나 외부 인증 제공자를 통한 로그인을 구현할 수 있습니다.

### 인가(Authorization, AuthZ)

인가는 사용자가 특정 리소스에 접근하거나 작업을 수행할 수 있는 권한이 있는지 판단하는 과정입니다.

일반적으로 사용자의 역할, 속성, 리소스와의 관계 및 사전에 정의된 권한 정책을 기반으로 접근 허용 여부를 결정합니다.

#### 주요 권한부여 모델 및 방식

| 종류 | 설명 |
| --- | --- |
| RBAC (Role-Based Access Control) | 사용자의 역할을 기반으로 권한을 부여 |
| ABAC (Attribute-Based Access Control) | 사용자, 리소스, 환경 등의 속성을 기반으로 접근 권한을 결정 |
| ReBAC (Relationship-Based Access Control) | 사용자와 리소스 간의 관계를 기반으로 접근 권한을 결정 |
| ACL (Access Control List) | 리소스별로 사용자 또는 그룹의 접근 권한을 명시적으로 정의 |

서비스의 규모가 커지고 사용자와 리소스 간의 관계가 복잡해질수록 권한 관리의 복잡성도 증가합니다. 따라서 서비스의 특성과 비즈니스 요구사항에 적합한 권한부여 모델을 선택하는 것이 중요합니다.

## 접근 제어(Access Control)

### 접근 제어란?

접근 제어(Access Control)는 적절한 권한을 가진 주체만 특정 시스템이나 리소스에 접근하고 허용된 작업을 수행할 수 있도록 통제하는 보안 메커니즘입니다. 접근 통제라고도 합니다.

접근 제어는 단순히 시스템에 대한 접속을 제한하는 것이 아니라, 사용자가 접근할 수 있는 리소스의 범위와 수행할 수 있는 작업까지 제어합니다.

#### 접근 제어의 구성 요소

| 구성 요소 | 설명 | 예시 |
| --- | --- | --- |
| 주체(Subject) | 접근을 요청하는 대상 | 사용자, 애플리케이션, 시스템 |
| 객체(Object) | 접근하고자 하는 리소스 | 파일, API, 데이터베이스 |
| 행위(Action) | 리소스에 수행하려는 작업 | 조회, 생성, 수정, 삭제 |
| 정책(Policy) | 접근 허용 여부를 판단하는 규칙 | 역할, 속성, 관계 기반 정책 |

#### 접근 제어의 과정

접근 제어는 일반적으로 식별, 인증, 인가 과정을 거쳐 이루어집니다. 시스템은 접근 요청에 대해 사용자의 신원과 권한을 확인하고, 정의된 정책에 따라 접근을 허용하거나 거부합니다.

이때 접근 권한을 어떤 기준으로 판단하는지에 따라 다양한 접근 제어 모델로 구분됩니다.

#### 주요 접근 제어 모델 및 방식

| 모델 | 권한 판단 기준 | 예시 |
| --- | --- | --- |
| DAC | 리소스 소유자의 재량 | 파일 소유자가 접근 권한 부여 |
| MAC | 시스템의 강제 보안 정책 | 보안 등급에 따른 접근 제한 |
| ACL | 리소스별 접근 권한 목록 | 특정 사용자의 문서 수정 허용 |
| RBAC | 역할(Role) | 정산 담당자만 정산 실행 가능 |
| ABAC | 속성(Attribute) | 소속 기관, 접속 시간 등에 따른 접근 허용 |
| ReBAC | 관계(Relationship) | 해당 프로젝트의 구성원만 접근 가능 |
| PBAC | 정책(Policy) | 사전에 정의된 정책에 따라 접근 결정 |

이 글에서는 서비스의 규모와 복잡성에 따른 권한 관리 방식을 살펴보기 위해 RBAC, ABAC, ReBAC를 중심으로 설명합니다.

### 접근 제어가 중요한 이유

인증을 통해 사용자의 신원을 확인하더라도 모든 사용자에게 동일한 접근 권한을 부여해서는 안 됩니다.

특히 서비스의 규모가 커질수록 사용자, 리소스, 비즈니스 요구사항이 다양해지기 때문에 권한을 체계적으로 관리하는 것이 중요합니다.

접근 제어는 다음과 같은 목적을 가집니다.

- **데이터 보호:** 인가되지 않은 사용자의 민감 정보 접근 및 유출 방지
- **권한 남용 방지:** 업무 범위를 벗어난 작업 및 과도한 권한 제한
- **보안 사고 피해 최소화:** 계정 탈취나 내부자 위협 발생 시 피해 범위 제한
- **규제 및 감사 대응:** 접근 권한과 접근 이력을 체계적으로 관리
- **운영 효율성 향상:** 일관된 권한 정책을 통해 권한 관리의 복잡성 감소

특히 금융 시스템에서는 개인정보, 거래 내역, 정산 데이터 등 민감한 정보를 다루기 때문에 리소스에 대한 접근뿐만 아니라 조회, 수정, 승인, 실행 등 개별 작업에 대한 권한도 세분화하여 관리해야 합니다.

### 최소 권한 원칙과 직무 분리

안전한 접근 제어 시스템을 설계하기 위해서는 최소 권한 원칙과 직무 분리를 고려해야 합니다.

#### 최소 권한 원칙(Principle of Least Privilege, PoLP)

사용자나 시스템에 업무 수행에 필요한 최소한의 권한만 부여하는 보안 원칙입니다.

예를 들어 거래 내역을 조회하는 담당자에게는 조회 권한만 부여하고, 거래 내역의 수정이나 삭제, 정산 실행 권한은 부여하지 않는 방식입니다.

이를 통해 불필요한 권한으로 인한 보안 사고와 데이터 유출 위험을 줄일 수 있습니다.

#### 직무 분리(Separation of Duties, SoD)

하나의 중요한 업무를 특정 사용자가 단독으로 처리할 수 없도록 업무와 권한을 여러 주체에게 분리하는 보안 원칙입니다.

예를 들어 금융 시스템에서 정산 요청, 승인, 실행 권한을 분리하고, 정산을 요청한 담당자가 자신의 요청을 직접 승인하지 못하도록 제한할 수 있습니다.

이를 통해 내부 부정행위, 권한 남용 및 업무 처리 과정에서 발생할 수 있는 오류를 방지할 수 있습니다.

| 구분 | 최소 권한 원칙(PoLP) | 직무 분리(SoD) |
| --- | --- | --- |
| 목적 | 불필요한 권한 제한 | 권한 집중 및 남용 방지 |
| 핵심 | 필요한 권한만 부여 | 업무와 권한을 분리 |
| 예시 | 조회 담당자에게 조회 권한만 부여 | 정산 요청자와 승인자를 분리 |

이러한 보안 원칙을 실제 시스템에 적용하기 위해서는 사용자의 권한을 어떤 기준으로 정의하고 관리할 것인지에 대한 설계가 필요합니다. 이를 위한 대표적인 방법이 권한부여 모델(Authorization Models)입니다.

## 권한부여 모델(Authorization Models)

권한부여 모델은 사용자에게 어떤 기준으로 권한을 부여하고, 리소스에 대한 접근 허용 여부를 판단할 것인지 정의하는 방식입니다.

서비스의 규모가 작을 때는 사용자별로 직접 권한을 부여하는 방식으로도 관리할 수 있지만, 사용자와 리소스가 증가하고 비즈니스 요구사항이 복잡해질수록 체계적인 권한 관리가 필요합니다.

대표적인 권한부여 모델을 살펴보고, 그중 RBAC, ABAC, ReBAC를 중심으로 권한 결정 방식과 특징을 비교해 보겠습니다.

### DAC, MAC, ACL

#### DAC(Discretionary Access Control, 임의적 접근 제어)

리소스 소유자가 자신의 재량에 따라 다른 사용자에게 접근 권한을 부여하거나 회수하는 방식입니다. 유연한 권한 관리가 가능하지만, 소유자의 판단에 따라 보안 정책이 일관되지 않을 수 있습니다.

#### MAC(Mandatory Access Control, 강제적 접근 제어)

시스템에서 정의한 보안 정책과 보안 등급을 기반으로 접근을 제어하는 방식입니다. 사용자가 임의로 권한을 변경할 수 없으며, 높은 수준의 보안이 요구되는 환경에서 활용됩니다.

#### ACL(Access Control List, 접근 제어 목록)

리소스별로 접근할 수 있는 사용자 또는 그룹과 허용된 작업을 목록으로 관리하는 방식입니다. 직관적이지만 사용자와 리소스가 증가할수록 관리가 복잡해질 수 있습니다.

| 구분 | 권한 판단 기준 | 특징 |
| --- | --- | --- |
| DAC | 리소스 소유자의 재량 | 유연한 권한 부여 |
| MAC | 시스템의 보안 정책 | 강제적인 접근 통제 |
| ACL | 리소스별 권한 목록 | 명시적인 권한 관리 |

### RBAC(Role-Based Access Control, 역할 기반 접근 제어)

RBAC는 사용자에게 직접 권한을 부여하는 대신, 조직 내 역할(Role)을 정의하고 각 역할에 필요한 권한(Permission)을 부여하는 방식입니다.

동일한 업무를 수행하는 사용자에게 동일한 역할을 할당함으로써 개별 사용자의 권한을 직접 관리할 필요가 줄어듭니다. 한 명의 사용자가 여러 역할을 가질 수도 있습니다.

예를 들어 특정 시스템에서는 다음과 같이 역할별 권한을 정의할 수 있습니다.

| 역할(Role) | 권한(Permission) |
| --- | --- |
| ☆☆ 담당자 | ☆☆ 내역 조회 |
| ★★ 담당자 | ★★ 내역 조회, ★★ 실행 |
| 승인 담당자 | ★★ 검토 및 승인 |
| 감사 담당자 | ☆☆ 내역 및 감사 로그 조회 |

#### 장점

- 역할 단위로 권한을 관리하므로 구조가 단순하고 직관적입니다.
- 동일한 업무를 수행하는 사용자에게 일관된 권한을 부여할 수 있습니다.
- 최소 권한 원칙과 직무 분리를 적용하기 용이합니다.

#### 한계

- 사용자의 역할 이외에 다양한 조건을 반영하기 어렵습니다.
- 세분화된 권한 요구사항이 증가하면 역할의 수가 급격히 늘어나는 역할 폭발(Role Explosion) 문제가 발생할 수 있습니다.

### ABAC(Attribute-Based Access Control, 속성 기반 접근 제어)

ABAC는 사용자, 리소스, 행위, 환경 등의 속성(Attribute)을 종합적으로 평가하고, 정의된 정책(Policy)에 따라 접근 권한을 결정하는 방식입니다.

RBAC가 사용자의 역할을 중심으로 권한을 판단한다면, ABAC는 접근 요청이 발생한 상황과 다양한 조건까지 고려합니다.

#### ABAC의 주요 속성

| 속성 | 설명 | 예시 |
| --- | --- | --- |
| Subject | 접근을 요청하는 주체의 속성 | 부서, 직급, 소속 기관 |
| Resource | 접근 대상 리소스의 속성 | 소유 기관, 보안 등급 |
| Action | 수행하려는 작업 | 조회, 수정, 삭제 |
| Environment | 접근 요청이 발생한 환경 | 접속 시간, IP, 위치 |

예를 들어 특정 시스템에서 다음과 같은 접근 정책을 정의할 수 있습니다.

#### ☆☆ 내역 조회 정책

- 사용자가 ★★ 부서에 소속되어 있는가?
- 사용자의 소속 기관과 ☆☆ 데이터의 기관이 일치하는가?
- 허용된 업무 시간 내에 접근하고 있는가?
- 사내에서 허용된 IP로 접근하고 있는가?

모든 조건을 충족하는 경우 접근을 허용한다.

#### 장점

- 다양한 조건을 조합하여 세분화된 접근 제어가 가능합니다.
- 사용자 및 환경의 변화에 따라 동적으로 권한을 판단할 수 있습니다.
- 세분화된 요구사항마다 새로운 역할을 생성해야 하는 문제를 완화할 수 있습니다.

#### 한계

- 속성과 정책이 증가할수록 설계 및 관리가 복잡해집니다.
- 접근이 허용되거나 거부된 원인을 추적하기 어려울 수 있습니다.
- 속성 정보의 정확성과 최신성을 유지해야 합니다.

### ReBAC(Relationship-Based Access Control, 관계 기반 접근 제어)

ReBAC는 사용자와 리소스, 또는 여러 엔티티 간의 관계(Relationship)를 기반으로 접근 권한을 결정하는 방식입니다.

사용자가 어떤 역할이나 속성을 가지고 있는지뿐만 아니라, ‘해당 리소스와 어떤 관계를 맺고 있는가?’를 중심으로 권한을 판단합니다.

ReBAC에서는 엔티티 간의 관계를 그래프 형태로 표현할 수 있으며, 직접적인 관계뿐만 아니라 다른 엔티티를 거치는 간접적인 관계도 권한 판단에 활용할 수 있습니다.

#### ReBAC의 주요 구성 요소

| 구성 요소 | 설명 | 예시 |
| --- | --- | --- |
| Subject | 접근을 요청하는 주체 | 사용자, 그룹 |
| Object | 접근 대상 리소스 | 문서, 프로젝트, 폴더 |
| Relationship | 엔티티 간의 관계 | owner, member, editor, viewer |
| Policy | 관계를 기반으로 권한을 결정하는 규칙 | 소유자와 편집자만 수정 가능 |

예를 들어 문서 공유 서비스에서는 다음과 같은 관계를 기반으로 권한을 결정할 수 있습니다.

| 주체 | 관계 | 객체 |
| --- | --- | --- |
| 사용자 A | member | 프로젝트 팀 |
| 프로젝트 팀 | editor | 문서 A |
| 사용자 B | viewer | 문서 A |

프로젝트 팀의 구성원에게 편집 권한을 상속하는 정책이 정의되어 있다면, 사용자 A는 문서에 대한 직접적인 권한이 없어도 프로젝트 팀과의 관계를 통해 문서를 수정할 수 있습니다. 반면 사용자 B는 문서를 조회할 수만 있습니다.

#### 장점

- 사용자, 조직, 그룹, 리소스 간의 복잡한 관계를 표현할 수 있습니다.
- 직접적인 권한뿐만 아니라 계층 구조와 간접적인 관계를 통한 권한 상속이 가능합니다.
- 문서 공유, 협업 서비스, 다중 테넌트 환경 등에서 유연한 권한 관리가 가능합니다.

#### 한계

- 관계 모델과 권한 상속 규칙의 설계가 복잡할 수 있습니다.
- 관계 데이터가 증가할수록 권한 평가 성능을 고려해야 합니다.
- 관계 변경 및 권한 회수 시 데이터 일관성을 유지해야 합니다.

대표적인 관계 기반 권한 관리 시스템으로는 Google Zanzibar가 있으며, 이에 대해서는 이후 기업 사례에서 자세히 살펴보겠습니다.

### 권한부여 모델 비교

| 구분 | RBAC | ABAC | ReBAC |
| --- | --- | --- | --- |
| 권한 판단 기준 | 역할 | 속성 | 관계 |
| 핵심 구성 요소 | User, Role, Permission | Attribute, Policy | Entity, Relationship |
| 권한 결정 방식 | 역할에 할당된 권한 확인 | 속성과 정책 평가 | 엔티티 간 관계 평가 |
| 구현 복잡도 | 비교적 낮음 | 높음 | 관계 구조에 따라 높음 |
| 권한 관리 | 역할 중심 | 정책 중심 | 관계 중심 |
| 주요 장점 | 단순하고 직관적인 관리 | 세분화된 동적 접근 제어 | 복잡한 관계 및 권한 상속 표현 |
| 주요 한계 | 역할 폭발 | 정책 관리 복잡성 | 관계 평가 성능 및 일관성 |
| 적합한 환경 | 기업 내부 시스템, 관리자 페이지 | 금융, 클라우드, 조건 기반 접근 제어 | 협업 서비스, 문서 공유, 다중 테넌트 환경 |

각 권한부여 모델은 서로 다른 문제를 해결하기 위해 사용되며, 반드시 하나의 모델만 선택해야 하는 것은 아닙니다.

예를 들어 RBAC를 통해 기본적인 업무 권한을 부여하고, ABAC를 통해 접속 환경이나 소속 기관에 따른 접근을 제한하며, ReBAC를 통해 특정 리소스에 대한 접근 관계를 관리할 수도 있습니다.

결국 서비스의 특성, 조직 구조, 리소스 간의 관계, 보안 요구사항을 고려하여 적절한 권한부여 모델을 선택하거나 조합하는 것이 중요합니다.

## 해외 기업 사례

### Slack - RBAC

기존 Slack에서는 대규모 조직에 제공하는 관리자 역할의 권한 범위가 지나치게 넓어, 특정 관리 기능을 사용하기 위해 관리자 역할을 부여하면 불필요한 권한까지 함께 부여되는 문제가 있었습니다.

이를 해결하기 위해 권한(Permission), 역할(Role), 엔티티(Entity)를 구분한 RBAC 시스템을 구축했습니다.

#### 주요 내용

- 기존 Member, Admin, Owner 역할의 한계
- Permission, Role, Entity를 기반으로 한 권한 관리
- 조직 및 워크스페이스 단위의 권한 부여
- 최소 권한 원칙을 고려한 역할 설계
- 클라이언트 UI 권한과 서버 권한 검증의 분리

![Slack - RBAC](/img/posts/security/authorization-models/slack.webp)

**참고 자료:** [Role Management at Slack](https://slack.engineering/role-management-at-slack/)

### Uber - ABAC

마이크로서비스 환경에서 서비스마다 다양한 권한 요구사항을 충족하고, 복잡한 인가 정책을 일관되게 관리하기 위해 ABAC를 활용한 사례입니다.

사용자, 리소스, 행위, 환경 등의 속성을 기반으로 접근 허용 여부를 판단하며, 정책 관리와 평가를 위한 공통 시스템을 제공합니다.

#### 주요 내용

- 마이크로서비스 환경에서의 권한 관리
- 속성 및 컨텍스트 기반 권한 판단
- 인가 정책 관리와 평가 체계
- 세분화된 동적 접근 제어

![Uber - ABAC](/img/posts/security/authorization-models/uber.webp)

**참고 자료:** [Attribute-Based Access Control at Uber](https://www.uber.com/us/en/blog/attribute-based-access-control-at-uber/)

### Google - ReBAC

Google Drive, YouTube, Google Photos, Calendar 등 다양한 서비스의 접근 권한을 일관된 데이터 모델과 정책을 통해 관리하기 위해 개발한 글로벌 인가 시스템입니다.

Zanzibar는 사용자와 리소스 간의 관계를 기반으로 권한을 관리하며, 대규모 분산 환경에서도 일관성 있는 권한 검증을 제공하도록 설계되었습니다.

#### 주요 내용

- 관계 튜플(Relation Tuple)을 활용한 권한 데이터 모델
- 직접적인 관계와 간접적인 관계 평가
- 분산 환경에서의 권한 데이터 일관성
- 캐싱 및 권한 평가 성능 최적화
- 낮은 응답 지연 시간과 높은 확장성

![Google - ReBAC](/img/posts/security/authorization-models/google.jpeg)

**참고 자료:** [Zanzibar: Google’s Consistent, Global Authorization System](https://www.usenix.org/conference/atc19/presentation/pang)

### Airbnb - ReBAC

모놀리식 아키텍처에서 서비스 지향 아키텍처(SOA)로 전환하면서 여러 서비스에 분산된 인가 로직과 권한 데이터를 통합하기 위해 중앙 집중형 인가 시스템인 Himeji를 개발한 사례입니다.

Google Zanzibar에서 영감을 받은 관계 기반 권한 모델을 활용하여 서비스 간 일관된 권한 관리를 지원합니다.

#### 주요 내용

- 프레젠테이션 계층에서 데이터 서비스 계층으로 권한 검증 위치 변경
- Zanzibar 기반 중앙 집중형 인가 시스템 구축
- 리소스가 변경될 때 권한 데이터를 기록하여 읽기 비용 감소
- 서비스 간 인가 정책의 일관성 확보
- 권한 검증 성능과 확장성

![Airbnb - ReBAC](/img/posts/security/authorization-models/airbnb.png)

**참고 자료:** [Himeji: A Scalable Centralized System for Authorization at Airbnb](https://medium.com/airbnb-engineering/himeji-a-scalable-centralized-system-for-authorization-at-airbnb-341664924574)

### Netflix - ReBAC + ABAC

Google Zanzibar에서 영감을 받은 오픈소스 인가 시스템인 SpiceDB에 속성 기반 접근 제어 기능을 결합한 사례입니다.

Netflix는 관계 기반 모델만으로 표현하기 어려운 조건부 권한 요구사항을 해결하기 위해 SpiceDB의 Caveats 기능 개발을 지원했습니다.

#### 주요 내용

- 관계 기반 권한 관리의 한계
- SpiceDB를 활용한 권한 관리
- Caveats를 활용한 조건부 권한 검증
- ReBAC와 ABAC의 결합
- 복잡한 사용자 유형 및 권한 요구사항 처리

**참고 자료:** [ABAC on SpiceDB: Enabling Netflix’s Complex Identity Types](https://netflixtechblog.com/abac-on-spicedb-enabling-netflixs-complex-identity-types-c118f374fa89)

## 기업별 권한 관리 방식 비교

| 기업 | 주요 모델 및 방식 | 해결하고자 한 문제 | 출처 |
| --- | --- | --- | --- |
| Slack | RBAC | 과도한 관리자 권한 | [보러가기](https://slack.engineering/role-management-at-slack/) |
| Uber | ABAC | 복잡한 조건 기반 권한 관리 | [보러가기](https://www.uber.com/us/en/blog/attribute-based-access-control-at-uber/) |
| Google | ReBAC | 글로벌 서비스 권한 관리 | [보러가기](https://www.usenix.org/conference/atc19/presentation/pang) |
| Airbnb | Zanzibar 기반 인가 | 서비스별 권한 로직 분산 | [보러가기](https://medium.com/airbnb-engineering/himeji-a-scalable-centralized-system-for-authorization-at-airbnb-341664924574) |
| Carta | Zanzibar 기반 인가 | 금융 데이터별 접근 제어 | [보러가기](https://medium.com/building-carta/authz-cartas-highly-scalable-permissions-system-782a7f2c840f) |
| Intuit | 동적 정책 기반 인가 | 역할 증가 및 조건부 권한 | [보러가기](https://medium.com/intuit-engineering/authz-intuits-unified-dynamic-authorization-system-bea554d18f91) |
| Netflix | ReBAC + ABAC | 복잡한 관계와 조건의 표현 | [보러가기](https://netflixtechblog.com/abac-on-spicedb-enabling-netflixs-complex-identity-types-c118f374fa89) |
| Convera | 정책 기반 인가 | 금융 API의 세밀한 권한 제어 | [보러가기](https://aws.amazon.com/blogs/architecture/how-convera-built-fine-grained-api-authorization-with-amazon-verified-permissions/) |
| 토스 | RBAC, Zero Trust | 분산된 계정 및 접근 통제 | [보러가기](https://toss.tech/article/22565) |
| 카카오엔터프라이즈 | RBAC | 권한 부여 및 회수 자동화 | [보러가기](https://www.kakaocorp.com/page/detail/11447) |
| 네이버 클라우드 | RBAC + ABAC | 리소스별 세밀한 접근 제어 | [보러가기](https://guide-fin.ncloud-docs.com/docs/ko/subaccount-overview) |
| 노머스 | ReBAC | 복잡한 조직 및 소속 관계 | [보러가기](https://tech.knowmerce.com/articles/rebac/) |

## 서비스 규모에 따른 권한 관리의 변화

![서비스 규모에 따른 권한 관리의 변화](authorization-evolution.png)

## 마무리

국내외 기업의 사례를 살펴보며 권한 관리에는 하나의 정답이 존재하지 않는다는 것을 알게 되었다.

RBAC, ABAC, ReBAC는 각각의 특징과 장단점이 있으며, 서비스의 규모와 비즈니스 요구사항에 따라 적절한 모델을 선택하거나 결합할 수 있다.

중요한 것은 단순히 권한을 세분화하는 것이 아니라, 최소 권한 원칙을 준수하면서도 일관성 있고 확장 가능한 권한 관리 체계를 구축하는 것이다.

결국 권한 관리는 단순한 보안 기능을 넘어 서비스의 성장과 변화를 함께 고려해야 하는 아키텍처 설계의 영역인 것 같다.



### 참고

[Gemini](https://gemini.google.com/)<br>
[ChatGPT](https://chatgpt.com/)<br>
[Claude.ai](https://claude.ai/)<br>
[Designing an authorization model for an enterprise](https://www.cerbos.dev/blog/designing-an-authorization-model-for-an-enterprise)<br>
[이용자 데이터 보호를 위한 끊임없는 카카오엔터프라이즈의 혁신](https://www.kakaocorp.com/page/detail/11447)<br>
[authn과 authz의 비교: 어떻게 다를까요?](https://www.cloudflare.com/ko-kr/learning/access-management/authn-vs-authz/)<br>
[What is identity and access management (IAM)?](https://www.cloudflare.com/learning/access-management/what-is-identity-and-access-management/)<br>
[What is two-factor authentication? | 2 step verification explained](https://www.cloudflare.com/learning/access-management/what-is-two-factor-authentication/)<br>
[What is TLS (Transport Layer Security)?](https://www.cloudflare.com/learning/ssl/transport-layer-security-tls/)<br>
[Authorization (AuthZ): Quick Start Guide for Enterprise Permissions](https://authzed.com/blog/authz-primer)<br>
[AuthN vs AuthZ: The Differences You Need to Know [2025]](https://www.osohq.com/learn/authn-vs-authz)<br>
[AuthZ(권한 부여)란 무엇인가?](https://blog.logto.io/ko/what-is-authz)<br>
[[정보보안] 5. 접근 제어](https://somuchthings.tistory.com/120)<br>
[인프라 서버/네트워크 시스템 접근제어](https://pnpsecure.com/02_2_dbsafer-am)<br>
[[네트워크] 접근 통제 정책 (MAC, DAC, RBAC)](https://wjddntjr555w.tistory.com/67)<br>
[역할 기반 액세스 제어(RBAC)란?](https://www.cloudflare.com/ko-kr/learning/access-management/role-based-access-control-rbac/)<br>
[역할 기반 액세스 제어(RBAC)란 무엇인가요?](https://www.ibm.com/kr-ko/think/topics/rbac)<br>
[ABAC 권한 부여를 통한 속성 기반 권한 정의](https://docs.aws.amazon.com/ko_kr/IAM/latest/UserGuide/introduction_attribute-based-access-control.html)<br>
[Azure ABAC(Azure 특성 기반 액세스 제어)란?](https://learn.microsoft.com/ko-kr/azure/role-based-access-control/conditions-overview)<br>
[권한관리 어디까지 해봤니? (RBAC, ABAC, ReBAC)](https://all-dev-kang.tistory.com/entry/%EA%B6%8C%ED%95%9C%EA%B4%80%EB%A6%AC-%EC%96%B4%EB%94%94%EA%B9%8C%EC%A7%80-%ED%95%B4%EB%B4%A4%EB%8B%88-RBAC-ABAC-ReBAC)<br>
[What Is Relationship-based access control (ReBAC)?](https://auth0.com/blog/relationship-based-access-control-rebac/)<br>
[ReBAC vs RBAC: What's the difference and which should you choose?](https://workos.com/blog/rebac-vs-rbac-whats-the-difference-and-which-should-you-choose)<br>
[Role Management at Slack](https://slack.engineering/role-management-at-slack/)<br>
[Attribute-Based Access Control at Uber](https://www.uber.com/us/en/blog/attribute-based-access-control-at-uber/)<br>
[Zanzibar: Google’s Consistent, Global Authorization System](https://www.usenix.org/conference/atc19/presentation/pang)<br>
[Himeji: A Scalable Centralized System for Authorization at Airbnb](https://medium.com/airbnb-engineering/himeji-a-scalable-centralized-system-for-authorization-at-airbnb-341664924574)<br>
[ABAC on SpiceDB: Enabling Netflix’s Complex Identity Types](https://netflixtechblog.com/abac-on-spicedb-enabling-netflixs-complex-identity-types-c118f374fa89)<br>