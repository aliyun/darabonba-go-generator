package main

import (
	"os"

	"github.com/alibabacloud-go/darabonba-openapi/v2/utils"
	ecs "github.com/alibabacloud-go/ecs-20140526/client"
	"github.com/alibabacloud-go/tea/dara"
)

func main() {
	endpoint := os.Getenv("ECS_TEST_ENDPOINT")
	if endpoint == "" {
		panic("run via header.js")
	}
	client, err := ecs.NewClient(&utils.Config{
		Endpoint: dara.String(endpoint), Protocol: dara.String("HTTP"), RegionId: dara.String("cn-hangzhou"),
		AccessKeyId: dara.String("example"), AccessKeySecret: dara.String("example-secret"),
	})
	if err != nil {
		panic(err)
	}
	result, err := client.DescribeRegions(&ecs.DescribeRegionsRequest{})
	if err != nil {
		panic(err)
	}
	if dara.StringValue(result.Body.RequestId) != "local-ecs-test" {
		panic("unexpected response")
	}
}
