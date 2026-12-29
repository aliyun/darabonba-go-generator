# ChangeLog
## 2.1.7 - 2026-12-28
> Include the endpoint source and the SDK module version, when available from Go build information, in the User-Agent of generated OpenAPI clients.
> Make retry backoff in context-aware functions cancellable through the caller's context, while avoiding generated time package and timer name collisions.

## 2.1.6 - 2026-11-10

> Fixed generated Go exceptions to return their concrete type name when no explicit name is set, so exception-based retry conditions can match errors such as `ServerError`.

## 2.1.5 - 2026-08-10

> Fixed emit valid Go string literals for quotes and backslashes.

## 2.1.4 - 2026-05-27

> Fixed import dara when not used.

## 2.1.2 - 2025-09-16

> Fixed the sse function with ctx error.

## 2.1.1 - 2025-07-23

> Fixed the sse function generate.

## 2.1.0 - 2025-07-23

> Add function with context generate.

## 2.0.9 - 2025-06-27

> Fixed the FileField model name.

## 2.0.8 - 2025-06-12

> Add default return in function.

## 2.0.6 - 2025-05-26

> Fixed the keywords type generation.

## 2.0.4 - 2025-05-08

> Improve the dir structure of the generated code.

## 2.0.3 - 2025-03-13

> Fixed the problem of args has error

## 2.0.1 - 2025-03-03

> Fixed the problem of model toMap generation

## 2.0.0 - 2025-03-03

> Upgrade By Darbaonba V2

## 1.1.8 - 2024-07-15

> Resolve description line

## 1.1.7 - 2024-05-29

> Resolve return type

## 1.1.6 - 2024-04-30

> Rollback the handling of construct initialization

## 1.1.5 - 2024-04-29

> Pretty api reference doc
> Fix extends interface
> Solve the problem of generating any structure under the map and the situation where the key is a variable when assigning a value to the map


## 1.1.4 - 2023-06-07

> Support map & slice whitout omitempty tag


## 1.1.3 - 2023-03-16

> Support any style for number value in map

## 1.1.2 - 2022-11-23

> Fix items type in array

## 1.1.1 - 2022-06-13

> Resolve typedef for return type

## 1.1.0 - 2022-05-23

> Fix map keyWord for import
> Fix map accessing when keys are variable
> Support typedef

## 1.0.25 - 2022-03-21

> Fix interface init & access

## 1.0.24 - 2021-12-21

> Support clientName
> Fix map import
> Fix interface && extends

## 1.0.23 - 2021-11-29

> Fix interface
> Support put key in map when key is variable

## 1.0.22 - 2021-11-24

> Add interface

## 1.0.21 - 2021-03-23

> Fix Api generator failed

## 1.0.18 - 2021-01-22

> Fix Default Return Error
> Fix Int Type Error

## 1.0.17 - 2021-01-15

> Fix Array Error

## 1.0.16 - 2021-01-14

> Fix io import error

## 1.0.15 - 2021-01-05

> Fix Model With Dot Error

## 1.0.14 - 2020-12-30

> Fix Import Error

## 1.0.13 - 2020-12-27

> Fix Main Args Error

## 1.0.12 - 2020-12-14

> Fix ExpandField Error

## 1.0.10 - 2020-11-18

> Support main func

## 1.0.9 - 2020-10-30

> Fix paramname error and try func response error

## 1.0.8 - 2020-10-12

> Support type model with module name.

## 1.0.7 - 2020-09-10

> Support itemType when it's type is model and fix array error.

## 1.0.6 - 2020-08-11

> Add default return to try block.

## 1.0.5 - 2020-08-11

> Support array_access.

## 1.0.4 - 2020-07-23

> Support expectedType.

## 1.0.3 - 2020-07-20

> Support multi-dimentional array and description.

## 1.0.2 - 2020-07-09

> Fix Error when returnType is map.

## 1.0.1 - 2020-06-19

> Improve Darabonba Go generator to be compatible with darafile.

## 1.0.0 - 2020-06-17

> Initialization release of the `Darabonba Code Generator for Go` Version 1.0.0 on NPM.
> See <https://www.npmjs.com/package/@darabonba/go-generator> for more information.
