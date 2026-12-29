// This file is auto-generated, don't edit it. Thanks.
package client

import (
  openapi "github.com/alibabacloud-go/darabonba-openapi/v2/client"
  openapiutil "github.com/alibabacloud-go/darabonba-openapi/v2/utils"
  gatewayclient "github.com/alibabacloud-go/alibabacloud-gateway-pop/client"
  "github.com/alibabacloud-go/tea/dara"
  _uaDebug "runtime/debug"
  _uaReflect "reflect"
  _uaStrings "strings"
)

type Client struct {
  openapi.Client
  DisableSDKError *bool
  EnableValidate *bool
}

func NewClient(config *openapiutil.Config)(*Client, error) {
  client := new(Client)
  err := client.Init(config)
  return client, err
}

func (client *Client)Init(config *openapiutil.Config)(_err error) {
  _err = client.Client.Init(config  )
  if _err != nil {
    return _err
  }
  _endpointSource := dara.StringValue(client.Endpoint)
  client.ProductId = dara.String("Ecs")
  gatewayClient, _err := gatewayclient.NewClient()
  if _err != nil {
    return _err
  }

  client.Spi = gatewayClient
  client.EndpointRule = dara.String("regional")
  client.EndpointMap = map[string]*string{
    "cn-hangzhou": dara.String("ecs-cn-hangzhou.aliyuncs.com"),
  }
  _err = client.CheckConfig(config)
  if _err != nil {
    return _err
  }
  client.Endpoint, _err = client.GetEndpoint(dara.String("ecs"), client.RegionId, client.EndpointRule, client.Network, client.Suffix, client.EndpointMap, client.Endpoint)
  if _err != nil {
    return _err
  }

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



func (client *Client) GetEndpoint (productId *string, regionId *string, endpointRule *string, network *string, suffix *string, endpointMap map[string]*string, endpoint *string) (_result *string, _err error) {
  if !dara.IsNil(endpoint) {
    _result = endpoint
    return _result , _err
  }

  if !dara.IsNil(endpointMap) && !dara.IsNil(endpointMap[dara.StringValue(regionId)]) {
    _result = endpointMap[dara.StringValue(regionId)]
    return _result, _err
  }

  _body, _err := openapiutil.GetEndpointRules(productId, regionId, endpointRule, network, suffix)
  if _err != nil {
    return _result, _err
  }
  _result = _body
  return _result, _err
}

// Summary:
//
// Queries a list of regions based on parameters such as billing method and resource type.
//
// @param request - DescribeRegionsRequest
//
// @param runtime - runtime options for this request RuntimeOptions
//
// @return DescribeRegionsResponse
func (client *Client) DescribeRegionsWithOptions (request *DescribeRegionsRequest, runtime *dara.RuntimeOptions) (_result *DescribeRegionsResponse, _err error) {
  if dara.BoolValue(client.EnableValidate) == true {
    _err = request.Validate()
    if _err != nil {
      return _result, _err
    }
  }
  query := map[string]interface{}{}
  if !dara.IsNil(request.AcceptLanguage) {
    query["AcceptLanguage"] = request.AcceptLanguage
  }

  if !dara.IsNil(request.InstanceChargeType) {
    query["InstanceChargeType"] = request.InstanceChargeType
  }

  if !dara.IsNil(request.OwnerAccount) {
    query["OwnerAccount"] = request.OwnerAccount
  }

  if !dara.IsNil(request.OwnerId) {
    query["OwnerId"] = request.OwnerId
  }

  if !dara.IsNil(request.ResourceOwnerAccount) {
    query["ResourceOwnerAccount"] = request.ResourceOwnerAccount
  }

  if !dara.IsNil(request.ResourceOwnerId) {
    query["ResourceOwnerId"] = request.ResourceOwnerId
  }

  if !dara.IsNil(request.ResourceType) {
    query["ResourceType"] = request.ResourceType
  }

  req := &openapiutil.OpenApiRequest{
    Query: openapiutil.Query(query),
  }
  params := &openapiutil.Params{
    Action: dara.String("DescribeRegions"),
    Version: dara.String("2014-05-26"),
    Protocol: dara.String("HTTPS"),
    Pathname: dara.String("/"),
    Method: dara.String("POST"),
    AuthType: dara.String("AK"),
    Style: dara.String("RPC"),
    ReqBodyType: dara.String("formData"),
    BodyType: dara.String("json"),
  }
  _body, _err := client.CallApi(params, req, runtime)
  if _err != nil {
    return _result, _err
  }
  _err = dara.Convert(_body, &_result)
  return _result, _err
}

// Summary:
//
// Queries a list of regions based on parameters such as billing method and resource type.
//
// @param request - DescribeRegionsRequest
//
// @return DescribeRegionsResponse
func (client *Client) DescribeRegions (request *DescribeRegionsRequest) (_result *DescribeRegionsResponse, _err error) {
  runtime := &dara.RuntimeOptions{}
  _body, _err := client.DescribeRegionsWithOptions(request, runtime)
  if _err != nil {
    return _result, _err
  }
  _result = _body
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
