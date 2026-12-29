// This file is auto-generated, don't edit it. Thanks.
package client

import (
  openapi "github.com/alibabacloud-go/darabonba-openapi/v2/client"
  spi "github.com/alibabacloud-go/alibabacloud-gateway-spi/client"
  gatewayclient "github.com/alibabacloud-go/alibabacloud-gateway-sls/client"
  "github.com/alibabacloud-go/tea/dara"
  _uaDebug "runtime/debug"
  _uaReflect "reflect"
  _uaStrings "strings"
)

type Client struct {
  openapi.Client
  DisableSDKError *bool
  EnableValidate *bool
  Client_  spi.Client
  A  *string
  B  *int
}

func NewClient(config *openapi.Config)(*Client, error) {
  client := new(Client)
  err := client.Init(config)
  return client, err
}

func (client *Client)Init(config *openapi.Config)(_err error) {
  _err = client.Client.Init(config  )
  if _err != nil {
    return _err
  }
  _endpointSource := dara.StringValue(client.Endpoint)
  client.Client_, _err = gatewayclient.NewClient()
  if _err != nil {
    return _err
  }

  client.Spi = client.Client_
  client.A = dara.String("test")
  client.B = dara.Int(1)
  if (client.AttributeMap != nil && client.AttributeMap.Key != nil) {
    client.AttributeMap.Key["productVersion"] = dara.String(_darabonbaProductVersion)
    if dara.StringValue(client.Endpoint) == "" {
      client.AttributeMap.Key["endpointSource"] = dara.String("u")
    } else if dara.StringValue(client.Endpoint) != _endpointSource {
      client.AttributeMap.Key["endpointSource"] = dara.String("l")
    } else {
      client.AttributeMap.Key["endpointSource"] = dara.String("p")
    }
  }
  return nil
}



func (client *Client) Test (project *string, logstore *string) (_result *string, _err error) {
  _result = dara.String("")
  return _result, _err
}


var _darabonbaProductVersion = func() string {
  info, ok := _uaDebug.ReadBuildInfo()
  if !ok {
    return "u"
  }
  pkg := _uaReflect.TypeOf((*Client)(nil)).Elem().PkgPath()
  for _, dep := range info.Deps {
    if dep.Path != pkg && dep.Path+"/client" != pkg {
      continue
    }
    if dep.Replace != nil {
      dep = dep.Replace
    }
    if _uaStrings.HasPrefix(dep.Version, "v") {
      return dep.Version
    }
  }
  return "u"
}()
